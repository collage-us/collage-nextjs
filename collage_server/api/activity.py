from flask import request, jsonify
import collage_server as collage
from collage_server.api.main import firebase_jwt_required

@collage.app.route('/api/get-activities', methods=['GET'])
@firebase_jwt_required
def get_activities():
    user_info = request.user
    user_id = user_info['db_user_id']

    try:
        connection = collage.model.get_db()
        with connection.cursor(dictionary=True) as cursor:
            delete_query = """
                DELETE FROM actions
                WHERE action_type = 'join'
                AND performed_at < DATE_SUB(NOW(), INTERVAL 5 DAY)
            """
            cursor.execute(delete_query)
            connection.commit()

            # query = """
            #     SELECT
            #         u.user_id,
            #         u.full_name,
            #         u.email,
            #         u.major,
            #         u.start_year,
            #         u.graduation_year,
            #         u.profile_img_url,
            #         a.action_id,
            #         a.action_type,
            #         a.action_key,
            #         a.performed_at,
            #         a.course_name
            #     FROM connections c
            #     JOIN users u
            #       ON u.user_id = c.followed_id
            #     JOIN actions a
            #       ON a.user_id = c.followed_id
            #     WHERE c.follower_id = %s
            #       AND c.relationship = 'following'
            #     ORDER BY a.performed_at DESC;
            # """
            query = """
                SELECT
                    u.user_id,
                    u.full_name,
                    u.email,
                    u.major,
                    u.start_year,
                    u.graduation_year,
                    u.profile_img_url,
                    a.action_id,
                    a.action_type,
                    a.action_key,
                    a.performed_at,
                    a.course_name
                FROM users u
                JOIN actions a
                  ON a.user_id = u.user_id
                WHERE a.user_id != %s
                ORDER BY a.performed_at DESC;
            """
            cursor.execute(query, (user_id,))
            rows = cursor.fetchall()

            # join_count = sum(1 for row in rows if row['action_type'] == 'join')
            join_count = 0

            actions_list = []

            premium_count = 0
            tenth_premium_purchase = False

            for row in rows:
                if row['action_id'] is None:
                    continue

                if row['action_type'] == "join":
                    join_count += 1

                if row['action_type'] == "premium_purchase":
                    premium_count += 1
                    if premium_count >= 10:
                        tenth_premium_purchase = True
                        premium_count = 0

                if row['action_type'] == "join" and join_count < 5 and join_count % 5 == 0:
                    continue  #only show join count if it's larger than 10
                
                action_dict = {
                    "action_id": row['action_id'],
                    "action_type": row['action_type'],
                    "action_key": row['action_key'],
                    "course_name": row['course_name'],
                    "performed_at": row['performed_at'],
                    "user_id": row['user_id'],
                    "full_name": row['full_name'],
                    "email": row['email'],
                    "major": row['major'],
                    "start_year": row['start_year'],
                    "graduation_year": row['graduation_year'],
                    "profile_img_url": row['profile_img_url'],
                    "tenth_premium_purchase": tenth_premium_purchase,
                    "join_count": join_count,
                }
                actions_list.append(action_dict)
                tenth_premium_purchase = False

            return jsonify(actions_list), 200

    except:
        # print("Error:", err)
        return jsonify({'error': 'Database error'}), 500


@collage.app.route('/api/get-weekly-activity', methods=['GET'])
@firebase_jwt_required
def get_weekly_activity():
    user_info = request.user
    user_id = user_info['db_user_id']

    try:
        connection = collage.model.get_db()
        with connection.cursor(dictionary=True) as cursor:
            # query = """
            #     SELECT
            #         COUNT(DISTINCT CASE WHEN action_type = 'course_save' THEN user_id END) AS saved_users,
            #         COUNT(DISTINCT CASE WHEN action_type = 'schedule_upload' THEN user_id END) AS schedule_upload_users,
            #         COUNT(DISTINCT CASE WHEN action_type = 'premium_purchase' THEN user_id END) AS premium_purchase_users
            #     FROM actions
            #     WHERE performed_at >= DATE_SUB(CURDATE(), INTERVAL DAYOFWEEK(CURDATE()) - 1 DAY)
            #         AND performed_at < DATE_ADD(
            #             DATE_SUB(CURDATE(), INTERVAL DAYOFWEEK(CURDATE()) - 1 DAY),
            #             INTERVAL 7 DAY
            #         );
            # """
            query = query = """
                SELECT
                    COUNT(DISTINCT CASE WHEN action_type = 'course_save' THEN user_id END) AS saved_users,
                    COUNT(DISTINCT CASE WHEN action_type = 'schedule_upload' THEN user_id END) AS schedule_upload_users
                FROM actions;
            """
            cursor.execute(query)
            stats = cursor.fetchall()[0]

            ai_usage_query = """
                SELECT COUNT(*) AS ai_mentor_queries FROM ai_mentor_queries;
            """
            cursor.execute(ai_usage_query)
            ai_output = cursor.fetchall()[0]

            output = {
                "saved_users": stats['saved_users'],
                "schedule_upload_users": stats['schedule_upload_users'],
                "ai_mentor_queries": ai_output['ai_mentor_queries']
            }

            return jsonify(output), 200

    except mysql.connector.Error as err:
        print("Error:", err)
        return jsonify({'error': 'Database error'}), 500