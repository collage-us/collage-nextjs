
from flask import request, jsonify
import flask
import collage_server as collage
from flask_jwt_extended import jwt_required, get_jwt
from collage_server.firebase import auth
from collage_server.server.main import firebase_jwt_required

# Return all followers for a given user.
@collage.app.route('/api/connections', methods=['GET'])
@firebase_jwt_required
def get_followers():
    # MAKE SURE TO SET THE ...id NAME AS "id" SO THE NETWORK COMPONENT WORKS
    user_info = request.user
    user_id = user_info['db_user_id']
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        cursor.execute("""
            SELECT
                u.user_id AS id,
                u.full_name AS name,
                u.email,
                u.profile_img_url AS profileImage,
                u.major,
                u.graduation_year AS gradYear,
                u.followers_count AS followersCount,
                COALESCE(
                    (
                        SELECT JSON_ARRAYAGG(m.full_name)
                        FROM (
                            SELECT m.full_name
                            FROM connections c1
                            JOIN connections c2 ON c1.followed_id = c2.followed_id
                            JOIN users m ON c1.followed_id = m.user_id
                            WHERE c1.follower_id = %s
                            AND c2.follower_id = u.user_id
                            LIMIT 2
                        ) m
                    ), JSON_ARRAY()
                ) AS top_two_mutuals
            FROM users u
            JOIN connections c ON u.user_id = c.follower_id AND c.relationship = 'following'
            WHERE c.followed_id = %s AND u.user_id != %s
        """, (user_id, user_id, user_id))
        followers = cursor.fetchall()
    if followers:
        return jsonify(followers), 200
    else:
        return jsonify({'message': 'No followers'})


# Return all users a given user is following.
@collage.app.route('/api/following', methods=['GET'])
@firebase_jwt_required
def get_following():
    user_info = request.user
    user_id = user_info['db_user_id']
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        cursor.execute("""
            SELECT
                u.user_id AS id,
                u.full_name AS name,
                u.email,
                u.profile_img_url AS profileImage,
                u.major,
                u.graduation_year AS gradYear,
                u.followers_count AS followersCount,
                COALESCE(
                    (
                        SELECT JSON_ARRAYAGG(m.full_name)
                        FROM (
                            SELECT m.full_name
                            FROM connections c1
                            JOIN connections c2 ON c1.followed_id = c2.followed_id
                            JOIN users m ON c1.followed_id = m.user_id
                            WHERE c1.follower_id = %s
                            AND c2.follower_id = u.user_id
                            LIMIT 2
                        ) m
                    ), JSON_ARRAY()
                ) AS top_two_mutuals
            FROM users u
            LEFT JOIN connections c ON u.user_id = c.followed_id AND c.follower_id = %s AND c.relationship = 'following'
            WHERE u.user_id != %s AND c.follower_id IS NOT NULL
        """, (user_id, user_id, user_id))
        following = cursor.fetchall()
    if following:
        return jsonify(following), 200
    else:
        return jsonify({'message': 'Not following anyone'})
    
@collage.app.route('/api/following/ids', metethods=['GET'])
@firebase_jwt_required
def get_following_ids_route():
    user_info = request.user
    user_id = user_info['db_user_id']
    connection = collage.model.get_db()

    with connection.cursor(dictionary=True) as cursor:
        cursor.execute("""
            SELECT u.user_id AS id
            FROM users u
            JOIN connections c ON u.user_id = c.followed_id
            WHERE c.follower_id = %s AND c.relationship = 'following'               
        """, (user_id,))
        following_ids = [row['id'] for row in cursor.fetchall()]
    
    return jsonify(following_ids), 200



# Return all follow requests a user has
@collage.app.route('/api/requests', methods=['GET'])
@firebase_jwt_required
def get_requests():
    user_info = request.user
    user_id = user_info['db_user_id']

    request_type = request.args.get("requestType", default="incoming")

    if request_type == "incoming":
        # "Incoming" means the current user is the one being followed (the "followed_id")
        # The 'users' table should represent the follower, i.e. the person requesting to follow me
        join_clause = "JOIN connections c ON u.user_id = c.follower_id"
        where_clause = "c.followed_id = %s AND c.relationship = 'pending'"
    elif request_type == "outgoing":
        # "Outgoing" means the current user is the follower (the "follower_id")
        # The 'users' table should represent the user I'm trying to follow
        join_clause = "JOIN connections c ON u.user_id = c.followed_id"
        where_clause = "c.follower_id = %s AND c.relationship = 'pending'"
    else:
        return jsonify({"error": "Invalid requestType parameter"}), 400

    query = f"""
        SELECT
            u.user_id AS id,
            u.full_name AS name,
            u.email,
            u.profile_img_url AS profileImage,
            u.major,
            u.graduation_year AS gradYear,
            u.followers_count AS followersCount,
            COALESCE(
                (
                    SELECT JSON_ARRAYAGG(m.full_name)
                    FROM (
                        SELECT m.full_name
                        FROM connections c1
                        JOIN connections c2 ON c1.followed_id = c2.followed_id
                        JOIN users m ON c1.followed_id = m.user_id
                        WHERE c1.follower_id = %s
                          AND c2.follower_id = u.user_id
                        LIMIT 2
                    ) m
                ), JSON_ARRAY()
            ) AS top_two_mutuals
        FROM users u
        {join_clause}
        WHERE {where_clause}
    """

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        cursor.execute(query, (user_id, user_id))
        requests = cursor.fetchall()
    if requests:
        return jsonify(requests), 200
    else:
        return jsonify({'message': 'No requests'})


@collage.app.route('/api/discover', methods=['GET'])
@firebase_jwt_required
def get_discover():
    user_info = request.user
    user_id = user_info['db_user_id']
    connection = collage.model.get_db()

    with connection.cursor(dictionary=True) as cursor:
        cursor.execute("""
            SELECT
                u.user_id AS id,
                u.full_name AS name,
                u.email,
                u.profile_img_url AS profileImage,
                u.major,
                u.graduation_year AS gradYear,
                u.followers_count AS followersCount,
                COALESCE(
                    (
                        SELECT JSON_ARRAYAGG(m.full_name)
                        FROM (
                            SELECT m.full_name
                            FROM connections c1
                            JOIN connections c2 ON c1.followed_id = c2.followed_id
                            JOIN users m ON c1.followed_id = m.user_id
                            WHERE c1.follower_id = %s
                            AND c2.follower_id = u.user_id
                            LIMIT 2
                        ) m
                    ), JSON_ARRAY()
                ) AS top_two_mutuals,
                (
                    0.5 * (
                        SELECT COUNT(*)
                        FROM connections mutual_follower
                        WHERE mutual_follower.followed_id = u.user_id
                        AND mutual_follower.follower_id IN (
                            SELECT followed_id FROM connections WHERE follower_id = %s
                        )
                    ) +
                    0.5 * (
                        SELECT COUNT(*)
                        FROM connections mutual_following
                        WHERE mutual_following.follower_id = u.user_id
                        AND mutual_following.followed_id IN (
                            SELECT follower_id FROM connections WHERE followed_id = %s
                        )
                    )
                ) AS ranking_score
            FROM users u
            LEFT JOIN connections c ON u.user_id = c.followed_id AND c.follower_id = %s
            WHERE u.user_id != %s AND c.follower_id IS NULL
            AND NOT EXISTS (
                SELECT 1
                FROM connections req
                WHERE req.follower_id = u.user_id
                AND req.followed_id = %s
                AND req.relationship = 'pending'
            )
            ORDER BY ranking_score DESC
        """, (user_id, user_id, user_id, user_id, user_id, user_id))
        suggested = cursor.fetchall()

    return jsonify(suggested), 200


# Follow a user by adding an entry in the connections table
@collage.app.route('/api/follow', methods=['POST'])
@firebase_jwt_required
def follow_user():
    user_info = request.user
    user_id = user_info['db_user_id']
    data = request.get_json()
    follower_id = user_id
    followed_id = data['follow_id']
    connection = collage.model.get_db()
    try:
        with connection.cursor(dictionary=True) as cursor:
            cursor.execute("""
                INSERT INTO connections (follower_id, followed_id, relationship)
                VALUES (%s, %s, %s)
                ON DUPLICATE KEY UPDATE relationship = %s
            """, (follower_id, followed_id, 'pending', 'pending'))
        connection.commit()
        return jsonify({'message': 'User followed successfully'}), 200
    except Exception as e:
        connection.rollback()
        return jsonify({'error': str(e)}), 500


@collage.app.route('/api/accept', methods=['POST'])
@firebase_jwt_required
def accept_user():
    user_info = request.user
    followed_id = user_info['db_user_id'] # The user who received the request
    data = request.get_json()
    follower_id = data['follow_id']  # The user who sent the request
    connection = collage.model.get_db()
    try:
        with connection.cursor(dictionary=True) as cursor:
            # Add or update the reverse relationship
            cursor.execute("""
                INSERT INTO connections (follower_id, followed_id, relationship)
                VALUES (%s, %s, %s)
                ON DUPLICATE KEY UPDATE relationship = %s
            """, (followed_id, follower_id, 'following', 'following'))

            # Update the request from pending to following
            cursor.execute("""
                UPDATE connections
                SET relationship = %s
                WHERE follower_id = %s AND followed_id = %s AND relationship = 'pending'
            """, ('following', follower_id, followed_id))
        connection.commit()
        return jsonify({'message': 'User followed successfully'}), 200
    except Exception as e:
        connection.rollback()
        return jsonify({'error': str(e)}), 500


# Remove a follower
@collage.app.route('/api/remove_user', methods=['DELETE'])
@firebase_jwt_required
def remove_request():
    user_info = request.user
    user_id = user_info['db_user_id']
    data = request.get_json()
    follower_id = data.get('follow_id')

    connection = collage.model.get_db()
    try:
        with connection.cursor(dictionary=True) as cursor:
            cursor.execute("""
                DELETE FROM connections
                WHERE follower_id = %s AND followed_id = %s
            """, (follower_id, user_id))

            cursor.execute("""
                DELETE FROM connections
                WHERE follower_id = %s AND followed_id = %s
            """, (user_id, follower_id))

        connection.commit()
        return jsonify({'message': 'User removed successfully'}), 200
    except Exception as e:
        connection.rollback()
        return jsonify({'error': str(e)}), 500

@collage.app.route('/api/unrequest', methods=['DELETE'])
@firebase_jwt_required
def unrequest():
    user_info = request.user
    user_id = user_info['db_user_id']
    followed_id = request.args.get('follow_id')

    if not followed_id:
        return jsonify({'error': 'Missing follow_id parameter'}), 400

    connection = collage.model.get_db()
    try:
        with connection.cursor(dictionary=True) as cursor:
            cursor.execute("""
                DELETE FROM connections
                WHERE follower_id = %s AND followed_id = %s
            """, (user_id, followed_id))

        connection.commit()
        return jsonify({'message': 'User removed successfully'}), 200
    except Exception as e:
        connection.rollback()
        return jsonify({'error': str(e)}), 500
