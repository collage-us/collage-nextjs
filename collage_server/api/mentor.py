import collage_server as collage
from collage_server.api.pdf_parser import extract_text_from_pdf
from collage_server.api.main import firebase_jwt_required
from collage_server.agent import Custom_Agent
from collage_server.agent import LlamaIndex_Agent
from collage_server.agent.prompt.mentor import form_system_prompt

from firebase_admin import storage
from flask import jsonify, request


@collage.app.route('/api/ai-alumni-mentor', methods=['POST'])
@firebase_jwt_required
def ai_alum_mentor():
    try:
        user_info = request.user
        uid = user_info['uid']
        user_email = user_info['email']

        user_input = request.json.get('query')
        history = request.json.get('history', [])

        # Database connection
        connection = collage.model.get_db()

        # Fetch resume from Firebase Storage
        resume = ""
        resume_path = f"users/{uid}/resume.pdf"
        bucket = storage.bucket("collage-849c3.appspot.com")
        blob = bucket.blob(resume_path)

        if blob.exists():
            temp_path = f"/tmp/{uid}_resume.pdf"
            blob.download_to_filename(temp_path)
            resume = extract_text_from_pdf(temp_path)

        with connection.cursor(dictionary=True) as cursor:
            cursor.execute("SELECT * FROM users WHERE email = %s", (user_email,))
            student_info = cursor.fetchone()
            student_info_prompt = str(student_info)
            user_id = student_info['user_id']

            # Track the user's query to display on the activity page
            cursor.execute(
                "INSERT INTO ai_mentor_queries (user_id) VALUES (%s)",
                (user_id,)
            )
            connection.commit()

        # mentor = Custom_Agent(
        #     system_prompt=form_system_prompt(student_info_prompt, resume),
        #     role="mentor"
        # )
        mentor = LlamaIndex_Agent(
            system_prompt=form_system_prompt(student_info_prompt, resume)
        )
        response = mentor.generate_response(user_input, history)
        return jsonify({'response': response})

    except Exception as e:
        print(f"Error in AI Mentor: {str(e)}")
        # Instead of breaking the AI Mentor
        # Allow the Mentor to convery error message back to the user
        return jsonify({'response': "I encountered an issue when responding to your request. Please try again."})
