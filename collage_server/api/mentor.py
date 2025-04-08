import collage_server as collage
from collage_server.api.pdf_parser import extract_text_from_pdf
from collage_server.api.main import firebase_jwt_required
from collage_server.agent import Custom_Agent
from collage_server.agent.prompt.mentor import form_system_prompt

from firebase_admin import storage
from flask import jsonify, request


# Redis connection setup
RESUME_CACHE_EXPIRY = 60 * 60 * 24 * 7  # 7 days
MENTOR_INTRO_CACHE_EXPIRY = 60 * 60 * 24  # 1 day


@collage.app.route('/api/ai-alumni-mentor', methods=['POST'])
@firebase_jwt_required
def ai_alum_mentor():
    try:
        user_info = request.user
        uid = user_info['uid']
        user_email = user_info['email']

        user_input = request.json.get('query')
        history = request.json.get('history', [])

        # Check if this is a mentor intro request
        if user_input == "mentor_intro":
            # Try to get mentor intro from Redis cache first
            mentor_intro = ""
            mentor_intro_cache_key = f"mentor_intro:{uid}"
            redis_client = collage.model.get_redis()

            try:
                cached_mentor_intro = redis_client.get(mentor_intro_cache_key)
                if cached_mentor_intro:
                    mentor_intro = cached_mentor_intro.decode('utf-8')
                    return jsonify({'response': mentor_intro})
            except Exception as redis_error:
                print(
                    f"Redis cache error for mentor intro: {str(redis_error)}")

            # If not in cache, generate the mentor intro
            # Database connection
            connection = collage.model.get_db()

            # Try to get resume from Redis cache first
            resume = ""
            cache_key = f"resume:{uid}"
            redis_client = collage.model.get_redis()

            try:
                cached_resume = redis_client.get(cache_key)
                if cached_resume:
                    resume = cached_resume.decode('utf-8')
            except Exception as redis_error:
                print(f"Redis cache error: {str(redis_error)}")

            # If not in cache, fetch from Firebase
            if not resume:
                resume_path = f"users/{uid}/resume.pdf"
                bucket = storage.bucket("collage-849c3.appspot.com")
                blob = bucket.blob(resume_path)

                if blob.exists():
                    temp_path = f"/tmp/{uid}_resume.pdf"
                    blob.download_to_filename(temp_path)
                    resume = extract_text_from_pdf(temp_path)

                    # Cache the resume in Redis
                    try:
                        if resume:
                            redis_client.setex(
                                cache_key, RESUME_CACHE_EXPIRY, resume)
                    except Exception as redis_error:
                        print(f"Redis cache storage error: {str(redis_error)}")

            with connection.cursor(dictionary=True) as cursor:
                cursor.execute(
                    "SELECT * FROM users WHERE email = %s", (user_email,))
                student_info = cursor.fetchone()
                student_info_prompt = str(student_info)
                user_id = student_info['user_id']

            sys_prompt = form_system_prompt(student_info_prompt)
            mentor = Custom_Agent(
                system_prompt=sys_prompt,
                role="mentor"
            )

            # Use the specialized mentor intro function
            response = mentor.generate_mentor_intro(resume)

            # Cache the mentor intro response
            try:
                if response:
                    redis_client.setex(
                        mentor_intro_cache_key, MENTOR_INTRO_CACHE_EXPIRY, response)
            except Exception as redis_error:
                print(
                    f"Redis cache storage error for mentor intro: {str(redis_error)}")

            return jsonify({'response': response})

        # Regular query handling
        # Database connection
        connection = collage.model.get_db()

        # Try to get resume from Redis cache first
        resume = ""
        cache_key = f"resume:{uid}"
        redis_client = collage.model.get_redis()

        try:
            cached_resume = redis_client.get(cache_key)
            if cached_resume:
                resume = cached_resume.decode('utf-8')
                # print(f"Resume for {uid} retrieved from cache")
        except Exception as redis_error:
            print(f"Redis cache error: {str(redis_error)}")

        # If not in cache, fetch from Firebase
        if not resume:
            resume_path = f"users/{uid}/resume.pdf"
            bucket = storage.bucket("collage-849c3.appspot.com")
            blob = bucket.blob(resume_path)

            if blob.exists():
                temp_path = f"/tmp/{uid}_resume.pdf"
                blob.download_to_filename(temp_path)
                resume = extract_text_from_pdf(temp_path)

                # Cache the resume in Redis
                # So that we don't have to fetch from Firebase Storage next time
                try:
                    if resume:
                        redis_client.setex(
                            cache_key, RESUME_CACHE_EXPIRY, resume)
                        # print(f"Resume for {uid} stored in cache")
                except Exception as redis_error:
                    print(f"Redis cache storage error: {str(redis_error)}")

        with connection.cursor(dictionary=True) as cursor:
            cursor.execute(
                "SELECT * FROM users WHERE email = %s", (user_email,))
            student_info = cursor.fetchone()
            student_info_prompt = str(student_info)
            user_id = student_info['user_id']

            # Track the user's query to display on the activity page
            cursor.execute(
                "INSERT INTO ai_mentor_queries (user_id) VALUES (%s)",
                (user_id,)
            )
            connection.commit()

        sys_prompt = form_system_prompt(student_info_prompt)
        mentor = Custom_Agent(
            system_prompt=sys_prompt,
            role="mentor"
        )
        response = mentor.generate_response(user_input, history, resume)
        return jsonify({'response': response})

    except Exception as e:
        print(f"Error in AI Mentor: {str(e)}")
        # Instead of breaking the AI Mentor
        # Allow the Mentor to convery error message back to the user
        return jsonify({'response': "I encountered an issue when responding to your request. Please try again."})
