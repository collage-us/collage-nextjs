from flask import request, jsonify
import flask
import collage_server as collage
from flask_jwt_extended import jwt_required, get_jwt
from collage_server.firebase import auth
from collage_server.server.main import firebase_jwt_required
from collage_server.server.network import get_following

@collage.app.route('/api/get-activities', methods=['GET'])
@firebase_jwt_required
def get_activities():
    connections_activity = []

    # get user ids
    response = request.get('api/following/ids')
    following_ids = response.json()

    try:
        connection = collage.model.get_db()
        with connection.cursor(dictionary=True) as cursor:

            for id in following_ids:

                # Fetch actions
                query = """
                    SELECT *
                    FROM actions
                    WHERE user_id = %s
                """
                cursor.execute(query, (id,))
                activities = cursor.fetchall()

                # add the new activities to connections_activity
                if activities:
                    connections_activity.extend(activities)

            if connections_activity:
                print("Loaded" + len(connections_activity) + "activities")
                return jsonify(connections_activity), 200
            else:
                return jsonify({'message': 'No connections have actions'})

    except mysql.connector.Error as err:
        print("Error:", err)
        return jsonify({'error': 'Database error'}), 500