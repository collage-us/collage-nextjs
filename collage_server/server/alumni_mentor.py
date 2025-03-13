import collage_server as collage
from collage_server.server.pdf_parser import extract_text_from_pdf
from collage_server.server.main import firebase_jwt_required
from collage_server.agent import Custom_Agent
from collage_server.agent.prompt.mentor import form_system_prompt

import os
from firebase_admin import storage
from dotenv import load_dotenv
from flask import jsonify, request


load_dotenv()

API_KEY = os.getenv("GOOGLE_API")
CSE_ID = os.getenv("CSE_ID")


@collage.app.route('/api/ai-alumni-mentor', methods=['POST'])
@firebase_jwt_required
def ai_alum_mentor():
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

    # Fetch user details
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT * FROM users WHERE email = %s", (user_email,))
    user_id = cursor.fetchone()['user_id']

    with connection.cursor(dictionary=True) as cursor:
        cursor.execute("SELECT * FROM users WHERE user_id = %s", (user_id,))
        student_info = cursor.fetchone()

    student_info_prompt = str(student_info)

    mentor = Custom_Agent(
        system_prompt=form_system_prompt(student_info_prompt, resume),
        role="mentor"
    )
    response = mentor.generate_response(user_input, history)
    return jsonify({'response': response})
