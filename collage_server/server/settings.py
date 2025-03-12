from flask import jsonify, request
import io
import mysql.connector
import collage_server as collage
from collage_server.firebase import auth
from collage_server.server.main import firebase_jwt_required

@collage.app.route('/api/get-notifications-preferences', methods=['GET'])
@firebase_jwt_required
def get_notifications_preferences():
    user_info = request.user
    user_email = user_info['email']

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        get_notifications_query = """
            SELECT email_notifs, friend_requests, feedback_notifs, scheduling_reminders, news_notifs, app_updates, support_notifs FROM notifications WHERE user_email=%s
        """
        cursor.execute(get_notifications_query, (user_email,))

        preferences = cursor.fetchone()
        if preferences is None:
            preferences = dict()
            preferences['user_email'] = user_email
            preferences['email_notifs'] = 1
            preferences['friend_requests'] = 1
            preferences['feedback_notifs'] = 0
            preferences['scheduling_reminders'] = 1
            preferences['news_notifs'] = 0
            preferences['app_updates'] = 0
            preferences['support_notifs'] = 0

    return jsonify(preferences)

@collage.app.route('/api/update-notifications-preferences', methods=['POST'])
@firebase_jwt_required
def update_notifications_preferences():
    user_info = request.user
    user_email = user_info['email']

    data = request.get_json()
    preferences = data.get("preferences", {})

    if not preferences:
        return jsonify({"error": "No preferences provided"}), 400

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        update_query = """
            UPDATE notifications
            SET {}
            WHERE user_email = %s
        """.format(", ".join([f"{key} = %s" for key in preferences.keys()]))

        values = list(preferences.values()) + [user_email]

        try:
            cursor.execute(update_query, values)
            if cursor.rowcount == 0:
                insert_query = """
                    INSERT INTO notifications (user_email)
                    VALUES (%s)
                """
                cursor.execute(insert_query, (user_email,))
                connection.commit()
                cursor.execute(update_query, values)
            connection.commit()
            return jsonify({"message": "Preferences updated successfully"}), 200
        except Exception as e:
            print("Database error:", e)
            connection.rollback()
            return jsonify({"error": "Failed to update preferences"}), 500

@collage.app.route('/api/get-profile-settings', methods=['GET'])
@firebase_jwt_required
def get_profile_settings():
    user_info = request.user
    user_email = user_info['email']

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        profile_query = """
            SELECT full_name, major, minor, college, graduation_year, linkedin_url, enrollment_date, credits_completed
            FROM users
            WHERE email=%s
        """
        cursor.execute(profile_query, (user_email,))

        profile = cursor.fetchone()
    
    return jsonify(profile)

@collage.app.route('/api/update-profile-info', methods=['POST'])
@firebase_jwt_required
def update_profile_info():
    user_info = request.user
    user_email = user_info['email']

    data = request.get_json()
    profile = data.get("profile", {})
    print(profile)

    if not profile:
        return jsonify({"error": "No profile provided"}), 400

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        update_query = """
            UPDATE users
            SET {}
            WHERE email = %s
        """.format(", ".join([f"{key} = %s" for key in profile.keys()]))

        values = list(profile.values()) + [user_email]

        try:
            cursor.execute(update_query, values)
            connection.commit()
            return jsonify({"message": "Profile updated successfully"}), 200
        except Exception as e:
            print("Database error", e)
            connection.rollback()
            return jsonify({"error": "Failed to update preferences"}), 500
