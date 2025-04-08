from collage_server.agent.prompt.course_summary import *
from collage_server.agent import Custom_Agent

import collage_server as collage
from flask import jsonify, request
from collage_server.api.main import firebase_jwt_required
from collage_server.api.pdf_parser import extract_text_from_pdf
from firebase_admin import storage

# Redis cache expiry time (same as mentor.py and advisor.py)
RESUME_CACHE_EXPIRY = 60 * 60 * 24 * 7  # 7 days in seconds
COURSE_SUMMARY_CACHE_EXPIRY = 60 * 60 * 24  # 1 day in seconds


@collage.app.route('/api/ai-summary', methods=['POST'])
@firebase_jwt_required
def ai_summary():
    user_info = request.user
    uid = user_info['uid']
    user_email = user_info['email']

    course_data = request.json.get('course', {})
    course_name = course_data.get('name', '')
    course_description = course_data.get('description', '')
    course_code = course_data.get('courseCode', '')
    credits = course_data.get('credits', '')
    department = course_data.get('department', '')
    percent_match = course_data.get('percentMatch', '')
    course_id = course_data.get('courseId', '')
    tags = ', '.join(course_data.get('tags', []))

    # Try to get course summary from Redis cache first
    course_summary = ""
    course_summary_cache_key = f"course_summary:{uid}:{course_id}"
    redis_client = collage.model.get_redis()

    try:
        cached_course_summary = redis_client.get(course_summary_cache_key)
        if cached_course_summary:
            course_summary = cached_course_summary.decode('utf-8')
            print(
                f"Course summary for {course_id} retrieved from cache for user {uid}")
            return jsonify({'response': course_summary})
    except Exception as redis_error:
        print(f"Redis cache error for course summary: {str(redis_error)}")

    # If not in cache, generate the course summary
    connection = collage.model.get_db()

    # Try to get resume from Redis cache first
    resume = ""
    cache_key = f"resume:{uid}"
    redis_client = collage.model.get_redis()

    try:
        cached_resume = redis_client.get(cache_key)
        if cached_resume:
            resume = cached_resume.decode('utf-8')
            print(f"Resume for {uid} retrieved from cache in course_summary")
    except Exception as redis_error:
        print(f"Redis cache error in course_summary: {str(redis_error)}")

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
                    print(
                        f"Resume for {uid} stored in cache from course_summary")
            except Exception as redis_error:
                print(
                    f"Redis cache storage error in course_summary: {str(redis_error)}")

    cursor = connection.cursor(dictionary=True)
    user_id_query = """
        SELECT user_id
        FROM users
        WHERE email = %s
    """
    cursor.execute(user_id_query, (user_email,))
    user_id = cursor.fetchone()['user_id']

    with connection.cursor(dictionary=True) as cursor:
        query = """
            SELECT *
            FROM users
            WHERE user_id = %s
        """
        cursor.execute(query, (user_id,))
        student_info = cursor.fetchone()

    with connection.cursor(dictionary=True) as cursor:
        cursor.execute("""
            SELECT COUNT(*) AS saved_count
            FROM saved_courses
            WHERE course_id = %s;
        """, (course_id,))
        saved_result = cursor.fetchone()
        num_saved = saved_result['saved_count'] if saved_result else 0

        # Query for the number of users who rated the class and the average rating
        cursor.execute("""
            SELECT COUNT(*) AS rating_count, AVG(rating) AS average_rating
            FROM user_ratings
            WHERE course_id = %s;
        """, (course_id,))
        rating_result = cursor.fetchone()
        num_rated = rating_result['rating_count'] if rating_result else 0
        avg_rating = rating_result['average_rating'] if rating_result else None

    student_info_prompt = str(student_info)

    system_prompt = form_course_summary_system_prompt(
        student_info_prompt, f"{course_code}, {course_name}", course_description, credits,
        department, tags, resume, percent_match, num_saved, num_rated, avg_rating
    )

    course_summarizer = Custom_Agent(
        system_prompt=system_prompt,
        role="advisor"
    )
    response = course_summarizer.generate_response(
        course_summary_user_prompt, "")

    # Cache the course summary response
    try:
        if response:
            redis_client.setex(
                course_summary_cache_key, COURSE_SUMMARY_CACHE_EXPIRY, response)
            print(
                f"Course summary for {course_id} stored in cache for user {uid}")
    except Exception as redis_error:
        print(
            f"Redis cache storage error for course summary: {str(redis_error)}")

    return jsonify({'response': response})
