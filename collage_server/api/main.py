import os
import flask
from flask import jsonify, request
import collage_server as collage
from dotenv import load_dotenv
from flask_jwt_extended import create_access_token, JWTManager, set_access_cookies, unset_jwt_cookies
from flask_cors import CORS
from firebase_admin import auth
from itsdangerous import URLSafeSerializer, BadData
from datetime import datetime, timedelta
from functools import wraps
from collage_server.firebase import auth

CORS(
    collage.app,
    resources={r"/*": {"origins": "*"}},
    expose_headers=["Authorization"],
    allow_headers=["Content-Type", "Authorization"],
    origins=[
        "http://localhost:3000",
        "https://collage-frontend-l3tra.ondigitalocean.app/"
    ],  # Frontend origin
    supports_credentials=True  # Allow credentials
)

# If JWT_COOKIE_SECURE is true, this will only allow the cookies that contain your JWTs to be sent
# over https. In production, this should always be set to True
# JWT_COOKIE_CSRF_PROTECT should be set to true in prod as well. This is true by default, but good to be explicit
collage.app.config['JWT_COOKIE_SECURE'] = False
collage.app.config['JWT_COOKIE_CSRF_PROTECT'] = False
collage.app.config['JWT_SECRET_KEY'] = os.getenv(
    'JWT_SECRET_KEY')  # Replace with your own secret key
collage.app.config['JWT_TOKEN_LOCATION'] = ['cookies']
collage.app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(minutes=30)
collage.app.config["JWT_SESSION_COOKIE"] = False
# Initialize JWTManager
jwt = JWTManager(collage.app)

load_dotenv()  # Load the environment variables from the .env file


def firebase_jwt_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header or 'Bearer ' not in auth_header:
            return jsonify({'error': 'Missing authorization token'}), 401

        id_token = auth_header.split('Bearer ')[1]
        try:
            decoded_token = auth.verify_id_token(id_token, check_revoked=True)
            request.user = decoded_token
            return f(*args, **kwargs)
        except auth.ExpiredIdTokenError:
            return jsonify({'error': 'Token expired'}), 401
        except auth.InvalidIdTokenError:
            return jsonify({'error': 'Invalid token'}), 401
    return wrapper


@collage.app.route('/api/', methods=['GET'])
def home():
    return jsonify(working=True), 200


@collage.app.route('/api/login', methods=['POST'])  # done
def login():
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        return jsonify({"error": "Unauthorized, no Auth"}), 401
    id_token = auth_header.split('Bearer ')[1]
    user_info = auth.verify_id_token(id_token)
    user_email = user_info['email'].lower()
    # print(user_info)

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        demo_query = """
            SELECT 1 FROM demo_users WHERE email = %s
        """
        cursor.execute(demo_query, (user_email,))
        is_demo_user = cursor.fetchone() is not None

        if user_email.endswith(".edu") or is_demo_user:
            """
                check here if user exists in database, if not, mark user as unregistered, otherwise mark user as registered.
            """
            user_query = """
                SELECT *
                FROM users
                WHERE email = %s
            """
            cursor.execute(user_query, (user_info['email'],))
            result = cursor.fetchone()

            # If user hasn't registered before
            if result is None or result['full_name'] == "placeholder":
                if result is not None and result['full_name'] == "placeholder":
                    cursor.execute("DELETE FROM users WHERE email = %s",
                                   (result["email"],))
                    connection.commit()
                # Insert placeholder user info to get user_id
                insert_new_query = """
                    INSERT INTO users (email, profile_img_url, full_name, is_demo)
                    VALUES (%s, %s, %s, %s)
                """
                cursor.execute(insert_new_query, (
                    user_info['email'], user_info['picture'], user_info['name'],
                    1 if is_demo_user else 0
                ))
                new_id = cursor.lastrowid
                connection.commit()
                # print(new_id)
                # Create user's jwt_token
                jwt_token = create_access_token(
                    identity=user_info['email'],
                    additional_claims={
                        "user_id": new_id,
                        "uid": user_info['uid'],
                        "email": user_info['email']
                    }
                )

                response = jsonify({
                    "status": "unregistered",
                    "access": jwt_token
                })
                set_access_cookies(response, jwt_token)
                custom_claims = {
                    "db_user_id": new_id
                }
                auth.set_custom_user_claims(user_info['uid'], custom_claims)
                # print(user_info['db_user_id'])
                return response, 200

            user_id = result['user_id']

            # Alex made a mistake, keep this query here to reupdate everyone's profile picture information
            if not result['profile_img_url'] or result['profile_img_url'].startswith("https://media.licdn.com"):
                fix_query = """
                    UPDATE users
                    SET profile_img_url = %s
                    WHERE user_id = %s
                """
                cursor.execute(fix_query, (user_info['picture'], user_id))

                connection.commit()
            # ----------------------------------- Keep this here -----------------------------------
            jwt_token = create_access_token(  # get rid of jwt tokens soon, using firebase auth now
                identity=user_info['email'],
                additional_claims={
                    "user_id": user_id,
                    "uid": user_info['uid'],
                    "email": user_info['email']
                }
            )  # create jwt token

            # If a user hasn't logged in in a while and hasn't updated their profile in a while redirect to sign up
            if result is not None and result['full_name'] != "placeholder":
                now = datetime.utcnow()
                if (now - result['created_at'] > timedelta(days=60) and now - result['last_updated'] > timedelta(days=30)):
                    response = jsonify({
                        "status": "renew"
                    })
                    set_access_cookies(response, jwt_token)
                    custom_claims = {
                        "db_user_id": user_id
                    }
                    auth.set_custom_user_claims(
                        user_info['uid'], custom_claims)
                    return response, 200

            # change the response to whatever is needed for other frontend operations
            response = jsonify({
                "status": "success",
                "registered": True,
                # "access": jwt_token
            })
            set_access_cookies(response, jwt_token)
            custom_claims = {
                "db_user_id": user_id
            }
            auth.set_custom_user_claims(user_info['uid'], custom_claims)
            return response, 200
        # If email is not allowed
        return jsonify({"status": "failed"}), 400


@collage.app.route('/api/signup', methods=['POST'])  # done
@firebase_jwt_required
def signup():
    """
        Users will be redirected here after a successful login if the login endpoint
        includes an 'unregistered' flag in the response.
    """
    user_info = request.user
    user_id = user_info['db_user_id']
    # print(user_id)
    data = flask.request.get_json()
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        update_query = """
            UPDATE users
            SET full_name = %s, start_year = %s, graduation_year = %s, credits_completed = %s, major = %s, linkedin_url = %s, college = %s, enrollment_date = %s WHERE user_id = %s
        """

        cursor.execute(update_query, (
            data['full_name'], data['start_year'],
            data['graduation_year'], data['credits_completed'],
            data['all_majors'], data['linkedin'], data['college'], data['registrationDate'], user_id
        ))
        connection.commit()

        # NEED TO TEST THIS
        if (data['renew'] == False):
            subscription_query = """
                INSERT INTO user_subscriptions (user_id)
                    VALUES (%s)
            """
            cursor.execute(subscription_query, (user_id,))

            # update actions
            try:
                with connection.cursor(dictionary=True) as cursor:
                    # insert new action
                    query = """
                        INSERT INTO actions (user_id, action_type)
                        VALUES (%s, 'join')
                    """
                    cursor.execute(query, (user_id,))
                    connection.commit()

            except Exception as e:
                print(f"Error logging join action: {e}")

    response = jsonify({
        "status": "success",
        "registered": True
    })

    return response, 200


@collage.app.route('/api/current-user', methods=['GET'])  # done
@firebase_jwt_required
def current_user():
    user_info = request.user
    email = user_info['email']
    uid = user_info['uid']  # which uid is this? user_id, db_user_id, or uid?
    return jsonify({'current_user': email.split('@')[0], 'uid': uid}), 200


@collage.app.route('/api/current-user-id', methods=['GET'])  # done
@firebase_jwt_required
def current_user_id():
    user_info = request.user
    user_id = user_info.get("db_user_id")
    connection = collage.model.get_db()
    if not user_id:
        return jsonify({"error": "User ID not found in token"}), 400
    return jsonify({"user_id": user_id}), 200


@collage.app.route('/api/logout', methods=['POST'])  # done
@firebase_jwt_required
def logout():
    # verify_user()
    try:
        auth.revoke_refresh_tokens(request.user["sub"])
        response = jsonify({
            "status": "success",
            "registered": False,
            "message": "logout successful"
        })
        unset_jwt_cookies(response)
        return response, 200
    except Exception as e:
        return jsonify({"error signing out": str(e)}), 401


@collage.app.route('/api/filters', methods=['POST'])  # done
@firebase_jwt_required
def get_filters():
    # verify_user()
    connection = collage.model.get_db()  # open db
    with connection.cursor(dictionary=True) as cursor:
        cursor.execute("""SELECT * FROM filters""")
        results = cursor.fetchall()
    response = []
    keys = {}
    counter = 0
    for result in results:
        if result['filter_cat'] not in keys:
            keys[result['filter_cat']] = counter
            counter += 1
            response.append({'category': result['filter_cat'], 'filters': []})
        response[keys[result['filter_cat']]]['filters'].append(result)
    for cat in response:
        cat['filters'] = sorted(
            cat['filters'], key=lambda x: x['filter_value'])
    return jsonify(response), 200


# done
@collage.app.route('/api/individual-course/<int:course_id>', methods=['GET'])
@firebase_jwt_required
def get_individual_course(course_id):
    user_info = request.user
    user_id = user_info['db_user_id']

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        search_query = """SELECT course_id, course_code, credit_hours, course_name, class_topic, icon_url, total_rating, tag_1, tag_2, tag_3, tag_4, tag_5, num_ratings, open_status FROM courses WHERE course_id=%s"""
        cursor.execute(search_query, (course_id,))
        results = cursor.fetchall()[0]
        # print(results)
        results['rating'] = 0
        if results['num_ratings'] != 0:
            results['rating'] = results['total_rating'] // results['num_ratings']
        results['percent_match'] = '96%'
        results['course_description'] = 'Temporary course description'
        results['department'] = 'LSA'
        results['open_status'] = 'Open'
        saved_query = """SELECT 1 FROM saved_courses WHERE course_id = %s AND user_id = %s"""
        cursor.execute(saved_query, (course_id, user_id,))
        # print(cursor.fetchall())
        if len(cursor.fetchall()) < 1:
            results['saved'] = False
        else:
            results['saved'] = True
    # print(results)
    return jsonify(results), 200


@collage.app.route('/api/rate', methods=['POST'])
@firebase_jwt_required
def update_rating_new():
    """
    Store or update a multi-dimensional rating for the user in user_ratings_new.
    Also optionally update the 'courses' table total_rating and num_ratings
    by computing the average of the five dimensions.
    """
    user_info = request.user
    user_id = user_info['db_user_id']
    data = request.get_json()  # should contain course_id and the 5 rating fields

    course_id = data.get('course_id')
    difficulty = data.get('difficulty')
    workload = data.get('workload')
    enjoyability = data.get('enjoyability')
    comprehension = data.get('comprehension')
    resume_booster = data.get('resume_booster')

    # Compute an overall "average rating" if you want to keep courses table in sync
    overall_rating = (difficulty + workload + enjoyability +
                      comprehension + resume_booster) / 5.0

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        initial_query = """
            SELECT email
            FROM users
            WHERE user_id = %s
        """
        cursor.execute(initial_query, (user_id,))
        email = cursor.fetchone()["email"]

        # 1) Check if user has already rated in user_ratings_new
        check_query = """
            SELECT * FROM user_ratings_new
            WHERE user_email = %s AND course_id = %s
            LIMIT 1
        """
        cursor.execute(check_query, (email, course_id))
        existing = cursor.fetchone()

        # 2) Retrieve old total_rating, num_ratings from courses
        rating_query = """
            SELECT total_rating, num_ratings
              FROM courses
             WHERE course_id = %s
        """
        cursor.execute(rating_query, (course_id,))
        course_row = cursor.fetchone()

        # If the course doesn't exist or something is off
        if not course_row:
            return jsonify({"error": "Course not found"}), 404

        old_total = course_row['total_rating']
        old_num_ratings = course_row['num_ratings']

        if existing:
            # 3a) If user already rated, update user_ratings_new
            update_query = """
                UPDATE user_ratings_new
                   SET difficulty=%s,
                       workload=%s,
                       enjoyability=%s,
                       comprehension=%s,
                       resume_booster=%s,
                       updated_at=NOW()
                 WHERE user_email=%s
                   AND course_id=%s
            """
            cursor.execute(
                update_query,
                (difficulty, workload, enjoyability,
                 comprehension, resume_booster, email, course_id)
            )

            # 3b) Also adjust total_rating in courses to reflect the updated average
            #     First, subtract out the old average, then add the new average.
            #     But we need the *previous* dimensions to recalc the difference,
            #     so we do a 2-step approach or re-calc from scratch. For brevity,
            #     we can re-calc the average across all user entries in user_ratings_new:
            recalc_query = """
                SELECT AVG((difficulty + workload + enjoyability + comprehension + resume_booster)/5) AS new_avg,
                       COUNT(*) AS new_count
                  FROM user_ratings_new
                 WHERE course_id = %s
            """
            cursor.execute(recalc_query, (course_id,))
            row = cursor.fetchone()
            new_avg = row['new_avg']
            new_count = row['new_count']

            if new_avg is not None:
                update_course = """
                  UPDATE courses
                     SET total_rating=%s,
                         num_ratings=%s
                   WHERE course_id=%s
                """
                cursor.execute(update_course, (new_avg *
                               new_count, new_count, course_id))

        else:
            # 4a) Insert a brand new row in user_ratings_new
            insert_query = """
                INSERT INTO user_ratings_new (
                    course_id, user_email, difficulty, workload,
                    enjoyability, comprehension, resume_booster
                ) VALUES (%s, %s, %s, %s, %s, %s, %s)
            """
            cursor.execute(
                insert_query,
                (course_id, email, difficulty, workload,
                 enjoyability, comprehension, resume_booster)
            )
            # 4b) Update total_rating in courses by re-calc or using the old approach
            new_num_ratings = old_num_ratings + 1
            new_total_rating = old_total + overall_rating  # old approach
            # Alternatively, re-calc using the aggregator approach again:
            recalc_query = """
                SELECT AVG((difficulty + workload + enjoyability + comprehension + resume_booster)/5) AS new_avg,
                       COUNT(*) AS new_count
                  FROM user_ratings_new
                 WHERE course_id = %s
            """
            cursor.execute(recalc_query, (course_id,))
            row = cursor.fetchone()
            new_avg = row['new_avg']
            new_count = row['new_count']

            if new_avg is not None and new_count is not None:
                update_course = """
                  UPDATE courses
                     SET total_rating=%s,
                         num_ratings=%s
                   WHERE course_id=%s
                """
                cursor.execute(update_course, (new_avg *
                               new_count, new_count, course_id))

    connection.commit()
    return jsonify(success=True), 200


@collage.app.route('/api/signup-courses', methods=['GET'])
@firebase_jwt_required
def get_signup_courses():
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        cursor.execute("""
            SELECT icon_url, course_id, course_code, course_name
            FROM courses
        """)
        course_list = cursor.fetchall()
    return jsonify(course_list), 200


@collage.app.route('/api/courses', methods=['GET'])  # done
@firebase_jwt_required
def getcourse():
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        cursor.execute("""
                    SELECT * FROM courses LIMIT 10
                """)
        results = cursor.fetchall()
    return jsonify(query_results=results), 200


@collage.app.route('/api/student', methods=['GET'])  # done
@firebase_jwt_required
def get_user_stats():
    # verify_user()
    user_info = request.user
    if 'db_user_id' in user_info:
        user_id = user_info['db_user_id']
    else:
        return jsonify({"error": "db_user_id not found"}), 400

    connection = collage.model.get_db()
    cursor = connection.cursor(dictionary=True)

    initial_query = """
        SELECT full_name, profile_img_url, major, minor, college
        FROM users
        WHERE user_id = %s
    """
    cursor.execute(initial_query, (user_id,))
    info = cursor.fetchone()

    follower_query = """
        SELECT COUNT(*)
        AS follower_count
        FROM connections
        WHERE followed_id = %s AND relationship = %s
    """
    cursor.execute(follower_query, (user_id, 'following'))
    follower_count = cursor.fetchone()['follower_count']

    following_query = """
        SELECT COUNT(*)
        AS viewer_count
        FROM profileViewers
        WHERE viewed_id = %s
    """
    cursor.execute(following_query, (user_id,))
    profile_viewers = cursor.fetchone()['viewer_count']

    student_info_query = """
        SELECT graduation_year, start_year
        FROM users
        WHERE user_id = %s
    """
    cursor.execute(student_info_query, (user_id,))
    student_info = cursor.fetchone()

    credits_completed_query = """
        SELECT credits_completed
        FROM users
        WHERE user_id = %s
    """
    cursor.execute(credits_completed_query, (user_id,))
    credits = cursor.fetchone()
    credits_completed = 0 if credits is None else credits['credits_completed']

    enrollment_date_query = """
        SELECT enrollment_date
        FROM users
        WHERE user_id = %s
    """
    cursor.execute(enrollment_date_query, (user_id,))
    enrollment_date = cursor.fetchone()
    # print(enrollment_date)
    # enrollment_date = datetime.date(2020,1,1) if enrollment_date is None else enrollment_date['enrollment_date']

    connection.close()

    response = {
        'full_name': info['full_name'],
        'prof_pic': info['profile_img_url'],
        'major': info['major'],
        'minor': info['minor'],
        'college': info['college'],
        'profile_viewers': profile_viewers,
        'follower_count': follower_count,
        'graduation_year': student_info['graduation_year'],
        'enrollment_date': enrollment_date['enrollment_date'],
        'registration_term': student_info['start_year'],
        'credits_completed': credits_completed
    }
    return jsonify(response)


@collage.app.route('/api/get-prof-pic', methods=['GET'])  # done
@firebase_jwt_required
def get_prof_pic():
    user_info = request.user
    user_id = user_info['db_user_id']

    connection = collage.model.get_db()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT profile_img_url
        FROM users
        WHERE user_id = %s
    """
    cursor.execute(query, (user_id,))
    info = cursor.fetchone()
    connection.close()

    return jsonify(info)


@collage.app.route('/api/view-profile', methods=['POST'])  # done
@firebase_jwt_required
def view_profile():
    user_info = request.user
    user_id = user_info['db_user_id']
    viewed_id = request.get_json()['viewed_id']
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        query = """
            INSERT INTO profileViewers (viewer_id, viewed_id) VALUES (%s, %s)
        """
        cursor.execute(query, (user_id, viewed_id))

    connection.commit()
    return jsonify(status='success'), 200


@collage.app.route('/api/unsubscribe/<token>')
def unsubscribe(token):
    s = URLSafeSerializer(collage.app.secret_key, salt='unsubscribe')
    try:
        email = s.loads(token)
        connection = collage.model.get_db()
        with connection.cursor() as cursor:
            following_query = """
                UPDATE users
                SET subscribed=%s
                WHERE email=%s
            """
            cursor.execute(following_query, (False, email))
    except BadData:
        return jsonify(error="Invalid link"), 400
    return jsonify(success=True), 200


@collage.app.route('/api/get-mailing/', methods=['GET'])
def fetch_subscribed():
    connection = collage.model.get_db()
    with connection.cursor() as cursor:
        following_query = """
            SELECT email
            FROM users
            WHERE subscribed = %s
        """
        cursor.execute(following_query, (True,))
        return jsonify(subscribed_users=[email[0] for email in cursor.fetchall()]), 200


@collage.app.route('/api/get-metrics/', methods=['GET'])
def fetch_metrics():
    connection = collage.model.get_db()
    metrics = {}

    with connection.cursor(dictionary=True) as cursor:
        # Count total saved courses (combined from all three saved_courses tables)
        cursor.execute("""
            SELECT
                (SELECT COUNT(*) FROM saved_courses_current) +
                (SELECT COUNT(*) FROM saved_courses_past) +
                (SELECT COUNT(*) FROM saved_courses_planned) as total_saved
        """)
        metrics["total_saved_courses"] = cursor.fetchone()["total_saved"]

        # Count total rated courses
        cursor.execute("""
            SELECT COUNT(*) as ratings_count
            FROM user_ratings_new
        """)
        metrics["total_rated_courses"] = cursor.fetchone()["ratings_count"]

        # Count total AI queries
        cursor.execute("""
            SELECT COUNT(*) as ai_queries
            FROM ai_mentor_queries
        """)
        metrics["total_ai_queries"] = cursor.fetchone()["ai_queries"]

        # Count total connections
        cursor.execute("""
            SELECT COUNT(*) as connections_count
            FROM connections
            WHERE relationship = 'following'
        """)
        metrics["total_connections"] = cursor.fetchone()["connections_count"]

        # Count engineering users - College of Engineering or LSA with CS/DS major
        cursor.execute("""
            SELECT COUNT(*) as engineering_users_count
            FROM users
            WHERE college = 'College of Engineering' OR (college = 'LSA' AND (major LIKE '%Computer Science%' OR major LIKE '%Data Science%'))
        """)
        metrics["engineering_users"] = cursor.fetchone()[
            "engineering_users_count"]

        # Count total users
        cursor.execute("""
            SELECT COUNT(*) as total_users_count
            FROM users
        """)
        metrics["total_users"] = cursor.fetchone()["total_users_count"]

    connection.close()
    return jsonify(metrics), 200


@collage.app.route('/api/delete/', methods=['GET'])
def delete():
    conn = collage.model.get_db()

    # Create a cursor object
    cursor = conn.cursor()

    # Execute a query
    cursor.execute("DELETE FROM users WHERE email = %s",
                   ('leohchoi@utexas.edu',))
    conn.commit()
    conn.close()
    # print('jaden deleted')
    return jsonify({"flag": "success"})


@collage.app.route('/collage/login')
def login_refresh():
    return flask.render_template('index.html')


@collage.app.route('/collage', defaults={'path': ''})
@collage.app.route('/collage/<path:path>')
def catch_refresh(path):
    return flask.render_template('index.html')


@collage.app.route('/api/manual-tags/<int:course_id>', methods=['GET'])
def get_manual_tags(course_id):
    """
    Returns all manual tags for a given course_id.
    """
    connection = collage.model.get_db()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT tag_name
        FROM manual_tags
        WHERE course_id = %s
    """
    cursor.execute(query, (course_id,))
    tags = [row["tag_name"] for row in cursor.fetchall()]
    connection.close()

    return jsonify({"manual_tags": tags})


@collage.app.route('/api/manual-tags', methods=['POST'])
@firebase_jwt_required
def update_manual_tags():
    """
    Adds or removes a manual tag for a given course.
    Expects JSON: { "course_id": <int>, "tag_name": <str>, "action": "add"|"remove" }
    """
    user_info = request.user
    user_id = user_info['db_user_id']
    data = flask.request.get_json()
    course_id = data.get("course_id")
    tag_name = data.get("tag_name")
    action = data.get("action")

    if not course_id or not tag_name or not action:
        return jsonify({"error": "Missing fields"}), 400

    connection = collage.model.get_db()
    cursor = connection.cursor(dictionary=True)

    if action == "add":
        # Check if it already exists
        check_query = """
            SELECT manual_tag_id FROM manual_tags
            WHERE course_id = %s AND tag_name = %s
        """
        cursor.execute(check_query, (course_id, tag_name))
        existing = cursor.fetchone()

        if existing:
            # Already in DB; do nothing or return some message
            connection.close()
            return jsonify({"message": "Tag already added"}), 200
        else:
            # Insert new row
            insert_query = """
                INSERT INTO manual_tags (course_id, tag_name)
                VALUES (%s, %s)
            """
            cursor.execute(insert_query, (course_id, tag_name))
            connection.commit()

    elif action == "remove":
        # Delete if it exists
        delete_query = """
            DELETE FROM manual_tags
            WHERE course_id = %s AND tag_name = %s
        """
        cursor.execute(delete_query, (course_id, tag_name))
        connection.commit()

    connection.close()

    return jsonify({"message": "Success"}), 200


"""--------------- DO NOT DELETE THIS !!! --------------"""
# @collage.app.route('/api/test/', methods=['GET'])
# def test():
#     # Load CSV files
#     course_tags_df = pd.read_csv("./collage/server/lsa_course_tags.csv")
#     course_info_df = pd.read_csv("./collage/server/WN2025.csv")
#     # Filter to keep only unique combinations of Subject and Catalog Nbr
#     course_info_df = course_info_df.drop_duplicates(subset=['Subject', 'Catalog Nbr'])
#     conn = collage.model.get_db()
#     cursor = conn.cursor()
#     print("Cursor created")
#     num_row = 0
#     num_actual_row = 0
#     # Step 1: Populate `courses` table
#     for _, row in course_info_df.iterrows():
#         num_row += 1
#         if num_row % 100 == 0:
#             print(f"Processed {num_row} rows")
#         # Extract only the subject code within parentheses using regex
#         subject_match = re.search(r'\((.*?)\)', row['Subject'])
#         if subject_match:
#             subject = subject_match.group(1)  # Get text inside parentheses
#         else:
#             subject = row['Subject'].strip()  # Fallback if format is unexpected
#         catalog_nbr = row['Catalog Nbr'].strip()
#         course_code = f"{subject} {catalog_nbr}"
#         course_name = row['Course Title']
#         instructor = row['Instructor']
#         # Extract credit hours, handling cases with ranges
#         units_value = row['Units']
#         if pd.notna(units_value):
#             credit_hours = int(float(units_value.split('-')[0].strip()))
#         else:
#             credit_hours = 0  # Default to 0 if Units is NaN
#         # Default values for additional fields
#         location = row.get('Location', '')  # Use empty string if Location is not available
#         open_status = row.get('Open Status', '')
#         # Retrieve tags from the course_tags_df DataFrame
#         course_tags_row = course_tags_df[course_tags_df['Course Number'] == course_code]
#         if not course_tags_row.empty:
#             tags = course_tags_row.iloc[0, 3:8].fillna('')  # Fill NaNs with empty strings
#             tag_1, tag_2, tag_3, tag_4, tag_5 = tags.tolist()
#             course_name = course_tags_row.iloc[0]['Course Title']
#             if num_row % 50 == 0:
#                 print(f"{course_code}: {course_name} found in tags CSV: {tag_1}, {tag_2}, {tag_3}, {tag_4}, {tag_5}")
#         else:
#             if num_row % 50 == 0:
#                 print(f"Not found in tags CSV: {course_code}")
#             continue
#         # Insert course data into the courses table
#         cursor.execute(
#             """
#             INSERT INTO courses (
#                 course_code, course_name, credit_hours, instructor_id, topic_description,
#                 course_description, class_topic, icon_url, total_rating, num_ratings,
#                 open_status, tag_1, tag_2, tag_3, tag_4, tag_5
#             )
#             VALUES (%s, %s, %s, NULL, '', '', %s, '', 0.0, 0, %s, %s, %s, %s, %s, %s)
#             """,
#             (course_code, course_name, credit_hours, subject, open_status, tag_1, tag_2, tag_3, tag_4, tag_5)
#         )
#         conn.commit()
#         num_actual_row += 1
#         print(f"Inserted {course_code}, Total inserted rows: {num_actual_row}")
#     # Close the database connection
#     cursor.close()
#     conn.close()
