import collage_server as collage
from flask import jsonify, request
import flask
import mysql.connector
from collage_server.api.main import firebase_jwt_required


@collage.app.route('/api/course/<int:course_id>', methods=['GET'])
@firebase_jwt_required
def get_course(course_id):
    try:
        connection = collage.model.get_db()
        with connection.cursor(dictionary=True) as cursor:
            # Fetch course details
            query = """
                SELECT course_code
                FROM courses
                WHERE course_id = %s
            """
            cursor.execute(query, (course_id,))
            course = cursor.fetchone()

            if course:
                return jsonify(course)
            else:
                return jsonify({'message': 'Course not found'}), 404

    except mysql.connector.Error as err:
        print("Error:", err)
        return jsonify({'error': 'Database error'}), 500


# Route to get Collage Board friends
@collage.app.route('/api/friends', methods=['GET'])
@firebase_jwt_required
def get_friends():
    try:
        connection = collage.model.get_db()
        with connection.cursor(dictionary=True) as cursor:
            # Fetch friends' data
            query = """
                SELECT user_id, full_name, major
                FROM users
                LIMIT 3
            """
            cursor.execute(query)
            friends = cursor.fetchall()

            friend_list = [
                {'user_id': friend['user_id'],
                    'full_name': friend['full_name'], 'major': friend['major']}
                for friend in friends
            ]
            return jsonify(friend_list)

    except mysql.connector.Error as err:
        print("Error:", err)
        return jsonify({'error': 'Database error'}), 500


@collage.app.route('/api/ai-usage', methods=['GET'])
@firebase_jwt_required
def get_ai_usage():
    user_info = request.user
    user_email = user_info['email']

    connection = collage.model.get_db()
    cursor = connection.cursor(dictionary=True)

    try:
        # Get user subscription status
        cursor.execute("""
            SELECT user_id
            FROM users
            WHERE email = %s
        """, (user_email,))
        user_data = cursor.fetchone()
        user_id = user_data['user_id']

        user_id_query = """
            SELECT *
            FROM user_subscriptions
            WHERE user_id = %s
        """
        cursor.execute(user_id_query, (user_id,))
        user_record = cursor.fetchone()
        if user_record is not None:
            plan_type = user_record['plan_type']
            status = user_record['status']
            subscribed = False
            if plan_type == "premium" and status == "active":
                subscribed = True
        else:
            subscribed = False

        # Return immediately for subscribed users
        if subscribed:
            return jsonify({'subscribed': True})

        # Get usage count for non-subscribed users
        cursor.execute("""
            SELECT COUNT(*) AS used_count
            FROM user_ai_usage
            WHERE user_id = %s
        """, (user_id,))
        usage_data = cursor.fetchone()

        return jsonify({
            'subscribed': False,
            'used': usage_data['used_count'],
            'remaining': 3 - usage_data['used_count']
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# Route to save a course for a user
@collage.app.route('/api/save-course', methods=['POST'])
@firebase_jwt_required
def save_course():
    user_info = request.user
    user_id = user_info['db_user_id']

    course_id = request.json.get('course_id')
    collection = request.json.get('collection')
    table_name = "saved_courses_" + collection.lower()
    course_name = request.json.get('course_name')

    try:
        connection = collage.model.get_db()
        with connection.cursor(dictionary=True) as cursor:
            # Insert saved course record
            query = f"""
                INSERT INTO `{table_name}` (user_id, course_id)
                VALUES (%s, %s)
            """
            cursor.execute(query, (user_id, course_id))
            connection.commit()

            # update actions
            try:
                with connection.cursor(dictionary=True) as cursor:
                    # make sure there are only 5 actions
                    count_query = """
                        SELECT COUNT(*) AS action_count
                        FROM actions
                        WHERE user_id = %s
                    """
                    cursor.execute(count_query, (user_id,))
                    action_count = cursor.fetchone()['action_count']

                    # if there are >= 5, delete the oldest action
                    if action_count >= 5:
                        deletion = """
                            DELETE FROM actions
                            WHERE user_id = %s
                            ORDER BY performed_at ASC
                            LIMIT 1
                        """
                        cursor.execute(deletion, (user_id,))
                        connection.commit()

                    # insert new action
                    query = """
                        INSERT INTO actions (user_id, action_type, action_key, course_name)
                        VALUES (%s, 'course_save', %s, %s)
                    """
                    cursor.execute(query, (user_id, course_id, course_name))
                    cursor.execute("""UPDATE courses SET num_saves=num_saves+1 WHERE course_id=%s""", (course_id,))
                    connection.commit()
            except Exception as e:
                print(f"Error logging course save action: {e}")

            return jsonify({'message': 'Course saved successfully'})

    except mysql.connector.Error as err:
        print("Error:", err)
        if err.errno == 1062:
            return jsonify({'error': 'Course already saved'}), 400
        else:
            return jsonify({'error': 'Database error', "err-descrption": err}), 500


@collage.app.route('/api/get-saved-courses', methods=['POST'])
@firebase_jwt_required
def get_saved_courses():
    data = request.get_json()
    email = data.get('email')
    collection_name = data.get('collection').lower()
    full_table_name = "saved_courses_" + collection_name
    if not email:
        return jsonify({'error': 'email is required'}), 400
    try:
        connection = collage.model.get_db()
        with connection.cursor(dictionary=True) as cursor:
            id_query = """
                SELECT user_id
                FROM users
                WHERE email = %s
            """
            cursor.execute(id_query, (email,))
            user_id = cursor.fetchone()['user_id']

            query = f"""
                SELECT course_id
                FROM `{full_table_name}`
                WHERE user_id = %s
            """
            cursor.execute(query, (user_id,))
            saved_courses = cursor.fetchall()

            if not saved_courses:
                return jsonify({"courses": []}), 200

            course_details = []

            # Loop through each saved course and fetch its details
            for course in saved_courses:
                course_id = course.get('course_id')
                if not course_id:
                    continue  # Skip if course_id is missing

                # Query to fetch course details by course_id
                course_query = """
                    SELECT course_id, icon_url, course_code, course_code, course_description, total_rating, num_ratings
                    FROM courses
                    WHERE course_id = %s
                """
                cursor.execute(course_query, (course_id,))
                course_info = cursor.fetchone()

                if course_info:
                    if course_info['num_ratings'] != 0:
                        course_info['rating'] = course_info['total_rating'] // course_info['num_ratings']
                    else:
                        course_info['rating'] = 0
                    course_details.append(course_info)

            return jsonify({"courses": course_details}), 200

    except mysql.connector.Error as err:
        print("Error:", err)
        if err.errno == 1062:
            return jsonify({'error': 'Course already saved'}), 400
        else:
            return jsonify({'error': 'Database error'}), 500


@collage.app.route('/api/is-course-saved/<int:course_id>', methods=['GET'])
@firebase_jwt_required
def is_course_saved(course_id):
    user_info = request.user
    user_id = user_info['db_user_id']
    try:
        connection = collage.model.get_db()
        with connection.cursor(dictionary=True) as cursor:
            query = """
                SELECT course_id
                FROM saved_courses_current
                WHERE user_id = %s AND course_id = %s
                UNION
                SELECT course_id
                FROM saved_courses_planned
                WHERE user_id = %s AND course_id = %s
                UNION
                SELECT course_id
                FROM saved_courses_past
                WHERE user_id = %s AND course_id = %s
                LIMIT 1
            """
            params = (user_id, course_id, user_id,
                      course_id, user_id, course_id)
            cursor.execute(query, params)
            course = cursor.fetchone()
            if course is None:
                return jsonify({'is_saved': False}), 200
            else:
                return jsonify({'is_saved': True}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@collage.app.route('/api/is-course-rated/<int:course_id>', methods=['GET'])
@firebase_jwt_required
def is_course_rated(course_id):
    user_info = request.user
    email = user_info['email']

    try:
        connection = collage.model.get_db()
        with connection.cursor(dictionary=True) as cursor:
            query = """
                SELECT course_id
                FROM user_ratings
                WHERE user_email = %s AND course_id = %s
            """

            cursor.execute(query, (email, course_id))
            course = cursor.fetchall()
            if len(course) == 0:
                return jsonify({'is_rated': False}), 200
            else:
                return jsonify({'is_rated': True}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@collage.app.route('/api/delete-saved-course', methods=['DELETE'])
@firebase_jwt_required
def delete_saved_course():
    user_info = request.user
    user_id = user_info['db_user_id']

    course_id = flask.request.json.get('course_id')
    collection_name = flask.request.json.get('collection')

    connection = collage.model.get_db()
    if collection_name:
        full_table_name = "saved_courses_" + collection_name.lower()
        with connection.cursor(dictionary=True) as cursor:
            query = f"""
              DELETE FROM `{full_table_name}`
              WHERE user_id=%s AND course_id = %s
          """
            cursor.execute(query, (user_id, course_id,))
            cursor.execute("""UPDATE courses SET num_saves=GREATEST(0, num_saves-1) WHERE course_id=%s""", (course_id,))
            connection.commit()

            return jsonify({'message': 'Course unsaved successfully'})
    else:
        with connection.cursor(dictionary=True) as cursor:
            query = """
              SELECT 'saved_courses_current' AS table_name
              FROM saved_courses_current
              WHERE user_id = %s AND course_id = %s
              UNION ALL
              SELECT 'saved_courses_planned' AS table_name
              FROM saved_courses_planned
              WHERE user_id = %s AND course_id = %s
              UNION ALL
              SELECT 'saved_courses_past' AS table_name
              FROM saved_courses_past
              WHERE user_id = %s AND course_id = %s
          """
            params = (user_id, course_id, user_id,
                      course_id, user_id, course_id)
            cursor.execute(query, params)
            results = cursor.fetchall()
            if not results:
                return jsonify({'message': 'Course not found in any saved categories.'}), 404
            full_table_name = [row['table_name'] for row in results]
            delete_query = f"""
              DELETE FROM `{full_table_name[0]}`
              WHERE user_id=%s AND course_id = %s
          """
            cursor.execute(delete_query, (user_id, course_id,))
            cursor.execute("""UPDATE courses SET num_saves=GREATEST(0, num_saves-1) WHERE course_id=%s""", (course_id,))
            connection.commit()
            return jsonify({'message': 'Course unsaved successfully'})


@collage.app.route('/api/top-six-followers', methods=['GET'])
@firebase_jwt_required
def top_six_followers():
    user_info = request.user
    user_id = user_info['db_user_id']

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        query = """
            SELECT
                u.user_id AS id,
                u.full_name AS name,
                u.major,
                u.profile_img_url AS profileImage,
                u.followers_count
            FROM
                users u
            LEFT JOIN
                connections c
            ON
                u.user_id = c.followed_id
                AND c.follower_id = %s
                AND (c.relationship = 'following' OR c.relationship = 'pending')
            WHERE
                c.follower_id IS NULL
                AND u.user_id != %s
            ORDER BY
                u.followers_count DESC
            LIMIT 20; -- Fetch more users to ensure high-quality ranking
        """
        cursor.execute(query, (user_id, user_id))
        results = cursor.fetchall()

    if not results:
        return jsonify({'message': 'No followers found'}), 200

    # Add ranking based on mutual connections
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        for result in results:
            suggested_user_id = result["id"]

            # Count mutual followers
            cursor.execute("""
                SELECT COUNT(*) AS mutual_followers
                FROM connections
                WHERE followed_id = %s AND follower_id IN (
                    SELECT followed_id FROM connections WHERE follower_id = %s
                )
            """, (suggested_user_id, user_id))
            mutual_followers_count = cursor.fetchone()["mutual_followers"]

            # Count mutual followings
            cursor.execute("""
                SELECT COUNT(*) AS mutual_followings
                FROM connections
                WHERE follower_id = %s AND followed_id IN (
                    SELECT follower_id FROM connections WHERE followed_id = %s
                )
            """, (suggested_user_id, user_id))
            mutual_followings_count = cursor.fetchone()["mutual_followings"]

            # Calculate ranking score
            result["ranking_score"] = mutual_followers_count * \
                0.5 + mutual_followings_count * 0.5

    # Sort by ranking score
    ranked_results = sorted(
        results, key=lambda x: x["ranking_score"], reverse=True)

    # Return the top 6 ranked users
    return jsonify(ranked_results[:6]), 200


@collage.app.route('/api/suggested-connections/<int:course_id>', methods=['GET'])
@firebase_jwt_required
def get_suggested_connections(course_id):
    user_info = request.user
    user_id = user_info['db_user_id']  # Logged-in user ID from JWT token

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        # Modified query to fetch course_code from the courses table
        query = """
            SELECT DISTINCT
                u.user_id AS id,
                u.full_name AS name,
                u.email,
                u.major,
                u.graduation_year,
                u.profile_img_url AS profileImage,
                ur.rating AS rating, -- Actual rating value
                IF(ur.rating IS NOT NULL, CONCAT('Rated ', ur.rating, '/5.0'), NULL) AS rating_text,
                IF(sc.course_id IS NOT NULL, CONCAT('Saved ', c.course_code), NULL) AS saved_text, -- Use course_code from courses table
                IF(ur.rating IS NOT NULL AND sc.course_id IS NOT NULL, 1, 0) AS rated_and_saved
            FROM
                users u
            LEFT JOIN
                user_ratings ur ON u.email = ur.user_email AND ur.course_id = %s
            LEFT JOIN
                saved_courses sc ON u.user_id = sc.user_id AND sc.course_id = %s
            LEFT JOIN
                courses c ON c.course_id = %s -- Join to fetch course_code
            WHERE
                (ur.course_id IS NOT NULL OR sc.course_id IS NOT NULL)  -- User has rated or saved the course
                AND u.user_id != %s  -- Exclude the logged-in user
            ORDER BY
                rated_and_saved DESC, ur.rating DESC  -- Rank by rated_and_saved and then by rating
        """
        cursor.execute(query, (course_id, course_id, course_id, user_id))
        results = cursor.fetchall()

    # Extract the top 3 students for the initial UI
    top_three_students = results[:3]

    # Return the top 3 and all results separately for "View All Collagers"
    response = {
        "top_three": top_three_students,
        "all_students": results  # Full list for the popup
    }

    return jsonify(response), 200
