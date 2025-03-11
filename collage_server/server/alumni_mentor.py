import collage_server as collage
from flask import jsonify, request
import flask
import mysql.connector
from collage_server.server.agent import collage_ai_agent, form_prompt_2, form_ai_summary_prompt
from flask_jwt_extended import jwt_required, get_jwt
from firebase_admin import storage
from collage_server.server.pdf_parser import extract_text_from_pdf
from collage_server.firebase import auth
from collage_server.server.main import firebase_jwt_required


def form_prompt(student_info_prompt, resume):
    return (
        f"You are a Collage Alumni Mentor with the following student information:\n"
        f"Please introduce yourself as the Collage Alumni Mentor (Collage, not College) at the first response\n"
        f"The student's information:\n"
        f"{student_info_prompt}\n"
        f"The student's resume:\n"
        f"{resume}\n"
        f"Provide a detailed and informative response."
    )


@collage.app.route('/api/ai-alumni-mentor', methods=['POST'])
@firebase_jwt_required
def ai_alum_mentor():
    user_info = request.user
    uid = user_info['uid']
    user_email = user_info['email']

    user_input = request.json.get('query')
    # course_data = request.json.get('course', {})
    # active_tab = request.json.get('tab', 'Academic')
    history = request.json.get('history', [])

    # course_name = course_data.get('name', 'the course')
    # course_description = course_data.get('description', '')
    # credits = course_data.get('credits', '')
    # department = course_data.get('department', '')
    # tags = ', '.join(course_data.get('tags', []))

    connection = collage.model.get_db()
    resume = ""
    resume_path = f"users/{uid}/resume.pdf"
    bucket = storage.bucket("collage-849c3.appspot.com")
    blob = bucket.blob(resume_path)

    if not blob.exists():
        print("Warning: resume not found")
    else:
        temp_path = f"/tmp/{uid}_resume.pdf"
        blob.download_to_filename(temp_path)
        resume = extract_text_from_pdf(temp_path)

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

    student_info_prompt = str(student_info)

    # Construct prompt with conversational history
    history_text = "\n".join(
        [f"{msg['role']}: {msg['content']}" for msg in history])

    system_prompt = form_prompt(
        student_info_prompt, resume
    )

    system_prompt += f"Previous conversation history:\n{history_text}\n"

    response = collage_ai_agent(system_prompt, user_input)
    return jsonify({'response': response})
