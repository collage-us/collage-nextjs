
from flask import request, jsonify
import flask
import collage_server as collage
from flask_jwt_extended import jwt_required, get_jwt
from collage_server.firebase import auth
from collage_server.server.main import firebase_jwt_required

@collage.app.route('/api/get-activities', methods=['GET'])
@firebase_jwt_required
def get_activities(user_id):
    try:
        connection = collage.model.get_db()
        with connection.cursor(dictionary=True) as cursor:
            # Fetch course details
            query = """
                SELECT *
                FROM actions
                WHERE user_id = %s
            """
            cursor.execute(query, (user_id,))
            activities = cursor.fetchone()

            if activities:
                return jsonify(activities)
            else:
                return jsonify({'message': 'Activities not found'}), 404

    except mysql.connector.Error as err:
        print("Error:", err)
        return jsonify({'error': 'Database error'}), 500