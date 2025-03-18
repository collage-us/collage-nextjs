from flask import jsonify, request, session
from ics import Calendar
from datetime import datetime, timedelta
import io
import mysql.connector
import collage_server as collage
from collage_server.firebase import auth
from collage_server.api.main import firebase_jwt_required
from flask_jwt_extended import jwt_required, get_jwt

# Route to get registration information
@collage.app.route('/api/registration-info', methods=['GET'])
@firebase_jwt_required
def get_registration_info():
    # user_info = request.user
    # email = user_info['email']

    email = request.args.get('email')
    if not email:
        return jsonify({'error': 'email is required'}), 400
    connection = collage.model.get_db()
    try:
        with connection.cursor(dictionary=True) as cursor:
            personal_info_query = """
                SELECT users.profile_img_url, users.full_name, users.pronouns, users.major, users.minor, users.college, users.graduation_year, users.enrollment_date, users.email, users.linkedin_url,
                (SELECT COUNT(*) FROM connections c WHERE c.followed_id = users.user_id AND relationship = 'following') AS follower_count,
                (SELECT COUNT(*) FROM connections c WHERE c.follower_id = users.user_id AND relationship = 'following') AS following_count
                FROM users WHERE users.email = %s
            """
            cursor.execute(personal_info_query, (email,))
            personal_data = cursor.fetchone()

            return jsonify({'personal': personal_data})

    except mysql.connector.Error as err:
        print("Error:", err)
        return jsonify({'error': 'Database error'}), 500


@collage.app.route('/api/update-pfp', methods=['POST'])
@firebase_jwt_required
def update_pfp():
    user_info = request.user
    user_id = user_info['db_user_id']

    data = request.get_json()
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        update_query = """
                    UPDATE users SET profile_img_url = %s WHERE user_id = %s
                """
        cursor.execute(
            update_query, (data['profile_img_url'], user_id))
    connection.commit()
    # also send back any other needed information later
    return jsonify(success=True), 200


@collage.app.route('/api/update-schedule', methods=['POST'])
@firebase_jwt_required
def update_schedule():
    data = request.get_json()
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        update_query = """
            UPDATE users SET schedule_ics_url = %s WHERE user_id = %s
        """
        cursor.execute(
            update_query, (data['schedule_img_url'], data['user_id']))
    connection.commit()
    return jsonify(success=True), 200


@collage.app.route('/api/update-resume', methods=['POST'])
@firebase_jwt_required
def update_resume():
    user_info = request.user
    user_id = user_info['db_user_id']
    data = request.get_json()
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        update_query = """
            UPDATE users SET resume_url = %s WHERE user_id = %s
        """
        cursor.execute(update_query, (data['resume_url'], user_id))
    connection.commit()
    return jsonify(success=True), 200


@collage.app.route('/api/get-schedule/', methods=['GET'])
@firebase_jwt_required
def get_schedule():
    user_id = request.args.get('user_id')
    if not user_id:
        return jsonify({'error': 'user_id is required'}), 400
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        query = """
            SELECT schedule_ics_url FROM users WHERE user_id = %s
        """
        cursor.execute(query, (user_id,))
        url = cursor.fetchone()['schedule_ics_url']
    connection.commit()
    return jsonify(schedule_ics_url=url), 200


@collage.app.route('/api/test-pfp', methods=['GET'])
@firebase_jwt_required
def get_test_pfp():
    user_info = request.user
    email = user_info['email']

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        update_query = """
                    SELECT profile_img_url FROM users WHERE email = %s
                """
        cursor.execute(update_query, (email,))
        url = cursor.fetchall()[0]['profile_img_url']
    return jsonify(profile_img_url=url), 200


@collage.app.route('/api/update-profile', methods=['POST'])
@firebase_jwt_required
def update_profile():
    data = request.get_json()
    info = data['profile']
    major = data['major']
    minor = data['minor']
    user_id = data['user_id']
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        update_query = """
            UPDATE users
            SET full_name = %s, pronouns = %s, major = %s, minor = %s, college = %s, graduation_year = %s, enrollment_date = %s, linkedin_url = %s, email = %s
            WHERE user_id = %s
        """
        cursor.execute(update_query, (info['full_name'], info['pronouns'], major, minor, info['college'],
                       info['graduation_year'], info['enrollment_date'], info['linkedin_url'], info['email'], user_id))
    connection.commit()
    return jsonify({'message': 'Profile updated successfully'}), 200

@collage.app.route('/api/activity-glimpse', methods=['GET'])
@firebase_jwt_required
def activity_glimpse():
    user_info = request.user
    user_id = user_info['db_user_id']

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        # schedule_query = """
        #     SELECT users.user_id, users.full_name, users.profile_img_url, users.schedule_ics_url
        #     FROM users
        #     JOIN connections
        #     ON users.user_id = connections.followed_id
        #     WHERE users.schedule_ics_url IS NOT NULL
        #     AND connections.relationship = 'following'
        #     AND connections.follower_id = %s;
        # """
        schedule_query = """
            SELECT users.user_id, users.full_name, users.profile_img_url, users.schedule_ics_url
            FROM users
            WHERE users.schedule_ics_url IS NOT NULL
            AND users.user_id != %s;
        """
        cursor.execute(schedule_query, (user_id,))
        schedule_users = cursor.fetchall()

        # resume_query = """
        #     SELECT users.user_id, users.full_name, users.profile_img_url, users.resume_url
        #     FROM users
        #     JOIN connections
        #     ON users.user_id = connections.followed_id
        #     WHERE users.resume_url IS NOT NULL
        #     AND connections.relationship = 'following'
        #     AND connections.follower_id = %s;
        # """
        resume_query = """
            SELECT users.user_id, users.full_name, users.profile_img_url, users.resume_url
            FROM users
            WHERE users.resume_url IS NOT NULL
            AND users.user_id != %s;
        """
        cursor.execute(resume_query, (user_id,))
        resume_users = cursor.fetchall()
    connection.commit()

    return jsonify({'schedule_users': schedule_users,
                    'resume_users': resume_users})
