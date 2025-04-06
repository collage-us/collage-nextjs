from collage_server.agent.prompt.advisor import form_personalized_system_prompt, form_normal_system_prompt
from collage_server.agent import Custom_Agent

import collage_server as collage
from flask import jsonify, request
from collage_server.api.main import firebase_jwt_required
from collage_server.api.pdf_parser import extract_text_from_pdf
from firebase_admin import storage

# Redis cache expiry time (same as mentor.py)
RESUME_CACHE_EXPIRY = 60 * 60 * 24 * 7  # 7 days in seconds


@collage.app.route('/api/ai-course-finder', methods=['POST'])
@firebase_jwt_required
def ai_course_finder():
    user_info = request.user
    uid = user_info['uid']
    user_email = user_info['email']

    user_input = request.json.get('query')
    course_data = request.json.get('course', {})
    active_tab = request.json.get('tab', 'Academic')
    history = request.json.get('history', [])

    course_name = course_data.get('name', 'the course')
    course_description = course_data.get('description', '')
    credits = course_data.get('credits', '')
    department = course_data.get('department', '')
    tags = ', '.join(course_data.get('tags', []))

    connection = collage.model.get_db()

    # Try to get resume from Redis cache first
    resume = ""
    cache_key = f"resume:{uid}"
    redis_client = collage.model.get_redis()

    try:
        cached_resume = redis_client.get(cache_key)
        if cached_resume:
            resume = cached_resume.decode('utf-8')
            print(f"Resume for {uid} retrieved from cache in advisor")
    except Exception as redis_error:
        print(f"Redis cache error in advisor: {str(redis_error)}")

    # If not in cache, fetch from Firebase
    if not resume:
        resume_path = f"users/{uid}/resume.pdf"
        bucket = storage.bucket("collage-849c3.appspot.com")
        blob = bucket.blob(resume_path)

        if not blob.exists():
            print("Warning: resume not found")
        else:
            temp_path = f"/tmp/{uid}_resume.pdf"
            blob.download_to_filename(temp_path)
            resume = extract_text_from_pdf(temp_path)

            # Cache the resume in Redis
            try:
                if resume:
                    redis_client.setex(cache_key, RESUME_CACHE_EXPIRY, resume)
                    print(f"Resume for {uid} stored in cache from advisor")
            except Exception as redis_error:
                print(
                    f"Redis cache storage error in advisor: {str(redis_error)}")

    personalization_enabled = True
    cursor = connection.cursor(dictionary=True)
    cursor.execute("""
        SELECT user_id
        FROM users
        WHERE email = %s
    """, (user_email,))
    user_data = cursor.fetchone()
    user_id = user_data['user_id']

    user_id_query = """
        SELECT *
        FROM user_subscriptions
        WHERE user_id = %s
    """
    cursor.execute(user_id_query, (user_id,))
    user_record = cursor.fetchone()
    if user_record is not None:
        plan_type = user_record['plan_type']
        status = user_record['status']
        subscribed = False
        if plan_type == "premium" and status == "active":
            subscribed = True
    else:
        subscribed = False

    # Check free question usage for non-subscribed users
    if not subscribed:
        usage_query = """
            SELECT COUNT(*) AS usage_count
            FROM user_ai_usage
            WHERE user_id = %s
        """
        cursor.execute(usage_query, (user_id,))
        usage = cursor.fetchone()
        if usage['usage_count'] >= 3:
            personalization_enabled = False
        else:
            # Record new usage
            insert_usage = """
                INSERT INTO user_ai_usage (user_id)
                VALUES (%s)
            """
            cursor.execute(insert_usage, (user_id,))
            connection.commit()

    # Construct appropriate prompt
    with connection.cursor(dictionary=True) as cursor:
        query = """
            SELECT *
            FROM users
            WHERE user_id = %s
        """
        cursor.execute(query, (user_id,))
        student_info = cursor.fetchone()

    student_info_prompt = str(student_info) if personalization_enabled else ""

    # Construct prompt based on personalization status
    if personalization_enabled:
        system_prompt = form_personalized_system_prompt(
            student_info_prompt, course_name, course_description,
            credits, department, tags, active_tab, resume
        )
    else:
        system_prompt = form_normal_system_prompt(
            course_name, course_description, credits,
            department, tags, active_tab
        )

    # Add conversation history
    history_text = "\n".join(
        [f"{msg['role']}: {msg['content']}" for msg in history])

    academic_advisor = Custom_Agent(
        system_prompt=system_prompt,
        role="advisor"
    )
    response = academic_advisor.generate_response(user_input, history_text)
    return jsonify({'response': response})
