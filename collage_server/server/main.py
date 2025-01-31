import os
import flask
from flask import jsonify, request
import collage_server as collage
from dotenv import load_dotenv
from flask_jwt_extended import create_access_token, get_jwt, jwt_required, JWTManager, jwt_required, set_access_cookies, unset_jwt_cookies
from flask_cors import CORS
from firebase_admin import credentials, auth, initialize_app
import json
from itsdangerous import URLSafeSerializer, BadData
from datetime import datetime, timedelta, timezone
from functools import wraps

CORS(
    collage.app,
    resources={r"/*": {"origins": "*"}},
    expose_headers=["Authorization"],
    allow_headers=["Content-Type", "Authorization"],
    origins=["http://localhost:3000"],  # Frontend origin
    supports_credentials=True  # Allow credentials
)

# If JWT_COOKIE_SECURE is true, this will only allow the cookies that contain your JWTs to be sent
# over https. In production, this should always be set to True
# JWT_COOKIE_CSRF_PROTECT should be set to true in prod as well. This is true by default, but good to be explicit
collage.app.config['JWT_COOKIE_SECURE'] = False
collage.app.config['JWT_COOKIE_CSRF_PROTECT'] = False
collage.app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY')  # Replace with your own secret key
collage.app.config['JWT_TOKEN_LOCATION'] = ['cookies']
collage.app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(minutes=30)
collage.app.config["JWT_SESSION_COOKIE"] = False 
# Initialize JWTManager
jwt = JWTManager(collage.app)

load_dotenv()  # Load the environment variables from the .env file

# GOOGLE_CLIENT_ID = os.environ['GOOGLE_CLIENT_ID']
# GOOGLE_SECRET_KEY = os.environ['GOOGLE_SECRET_KEY']

# initialize_app(
#     credentials.Certificate(json.loads(os.environ['FIREBASE_CONFIG'])),
#     {
#         "storageBucket": "collage-849c3.appspot.com"
#     }
# )

creds = credentials.Certificate(json.loads(os.environ['FIREBASE_CONFIG']))

initialize_app(creds, { "storageBucket": "collage-849c3.appspot.com" })

# For refreshing our tokens
# @collage.app.after_request
# def refresh_expiring_jwts(response):
#     try:
#       token = get_jwt()
#       exp_timestamp = token["exp"]
#       now = datetime.now(timezone.utc)
#       target_timestamp = datetime.timestamp(now + timedelta(minutes=15))
#       if target_timestamp > exp_timestamp:
#           jwt_token = create_access_token(
#               identity=token["sub"],
#               additional_claims={
#                   "user_id": token["user_id"],
#                   "uid": token["uid"],
#                   "email": token["email"]
#               }
#           )
#           set_access_cookies(response, jwt_token)
#       return response
#     except (RuntimeError, KeyError):
#         # in case non valid jwt token or when it doesn't exist or expired
#         return response

def firebase_jwt_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header or 'Bearer ' not in auth_header:
            return jsonify({'error': 'Missing authorization token'}), 401
            
        id_token = auth_header.split('Bearer ')[1]
        
        try:
            decoded_token = auth.verify_id_token(id_token)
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


@collage.app.route('/api/login', methods=['POST'])
def login():
    # id_token = request.json.get("idToken")
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        return jsonify({"error": "Unauthorized, no Auth"}), 401
    id_token = auth_header.split('Bearer ')[1]
    user_info = auth.verify_id_token(id_token)
    user_email = user_info['email'].lower()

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
            if result is None:
                # Insert placeholder user info to get user_id
                insert_new_query = """
                    INSERT INTO users (email, profile_img_url, full_name, is_demo)
                    VALUES (%s, %s, %s, %s)
                """
                cursor.execute(insert_new_query, (
                    user_info['email'], user_info['picture'], "placeholder",
                    1 if is_demo_user else 0
                ))
                new_id = cursor.lastrowid
                connection.commit()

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
                    "db_id": new_id
                }
                auth.set_custom_user_claims(user_info['uid'], custom_claims)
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
            jwt_token = create_access_token(
                identity=user_info['email'],
                additional_claims={
                    "user_id": user_id,
                    "uid": user_info['uid'],
                    "email": user_info['email']
                }
            )  # create jwt token
            # change the response to whatever is needed for other frontend operations
            response = jsonify({
                "status": "success",
                "registered": True,
                # "access": jwt_token
            })
            set_access_cookies(response, jwt_token)
            custom_claims = {
                "db_id": user_id
            }
            auth.set_custom_user_claims(user_info['uid'], custom_claims)
            return response, 200
        # If email is not allowed
        return jsonify({"status": "failed"}), 400


@collage.app.route('/api/signup/', methods=['POST'])
@jwt_required()
def signup():
    """
        Users will be redirected here after a successful login if the login endpoint
        includes an 'unregistered' flag in the response.
    """
    jwt_data = get_jwt()
    user_id = jwt_data['user_id']
    data = flask.request.get_json()
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        update_query = """
            UPDATE users
            SET full_name = %s, start_year = %s, graduation_year = %s, credits_completed = %s, major = %s WHERE user_id = %s
        """

        cursor.execute(update_query, (
            data['full_name'], data['start_year'],
            data['graduation_year'], data['credits_completed'],
            data['all_majors'], user_id
        ))
        connection.commit()

    response = jsonify({
        "status": "success",
        "registered": True
    })

    return response, 200


@collage.app.route('/api/current-user/', methods=['GET'])
@jwt_required()
def current_user():
    jwt_data = get_jwt()
    email = jwt_data['email']
    uid = jwt_data['uid']
    return jsonify({'current_user': email.split('@')[0], 'uid': uid}), 200


@collage.app.route('/api/current-user-id/', methods=['GET'])
@jwt_required()
def current_user_id():
    jwt_data = get_jwt()
    user_id = jwt_data.get("user_id")
    connection = collage.model.get_db()
    if not user_id:
        return jsonify({"error": "User ID not found in token"}), 400
    return jsonify({"user_id": user_id}), 200


@collage.app.route('/api/logout/', methods=['POST'])
@jwt_required()
def logout():
    # verify_user()
    flask.session['registered'] = False
    flask.session['current_user'] = None
    flask.session['user_id'] = None
    flask.session['uid'] = None
    response = jsonify({"message": "logout successful", "registered": False})
    unset_jwt_cookies(response)
    # Demonstration how to get the cookie
    # jwt_token = flask.request.cookies.get('access_token')
    # current_user = get_jwt_identity()
    return response, 200


@collage.app.route('/api/filters', methods=['POST'])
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


@collage.app.route('/api/individual-course/<int:course_id>', methods=['GET'])
@jwt_required()
def get_individual_course(course_id):
    jwt_data = get_jwt()
    user_id = jwt_data['user_id']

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
@jwt_required()
def update_rating():
    jwt_data = get_jwt()
    email = jwt_data['email']
    data = request.get_json()

    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        check_query = """
                    SELECT * FROM user_ratings WHERE user_email = %s AND course_id = %s
                """
        cursor.execute(
            check_query, (email, data['course_id']))
        results = cursor.fetchall()
        # print(results)
        rating_query = """
                    SELECT total_rating, num_ratings FROM courses WHERE course_id = %s
                """
        cursor.execute(rating_query, (data['course_id'],))
        rating_results = cursor.fetchall()[0]
        # if user has already rated then replace old data
        if len(results) > 1:
            update_course = """UPDATE courses SET total_rating = %s WHERE course_id = %s"""
            udpate_rating = """UPDATE user_ratings SET rating = %s WHERE user_email = %s AND course_id = %s"""
            new_rating = rating_results['total_rating'] - \
                results[0]['rating'] + data['rating']
            cursor.execute(update_course, (new_rating, data['course_id']))
        # if user has not rated then update with new data
        else:
            update_course = """UPDATE courses SET total_rating = %s, num_ratings = %s WHERE course_id = %s"""
            new_rating = rating_results['total_rating'] + data['rating']
            num_ratings = rating_results['num_ratings'] + 1
            udpate_rating = """INSERT INTO user_ratings (rating, user_email, course_id) VALUES (%s, %s, %s)"""
            cursor.execute(update_course, (new_rating,
                           num_ratings, data['course_id'],))
        cursor.execute(udpate_rating, (data['rating'],
                       email, data['course_id']))

    connection.commit()
    # also send back any other needed information later
    return jsonify(success=True), 200


@collage.app.route('/api/update-courses/', methods=['GET'])
@jwt_required()
def updatecourse():
    updates = [{'icon_url': 'comms', 'subjects': ['AERO', 'ALA', 'WRITING', 'URP', 'POLSCI', 'UC', 'RCCWLIT', 'COMM', 'MILSCI', 'COMPFOR', 'LSWA', 'COMPlIT', 'EEB', 'INTLSTD', 'EHS', 'ELI']},
               {'icon_url': 'cs', 'subjects': [
                   'EECS', 'TO', 'ARCH', 'SI', 'RCNSCI', 'MATSCIE', 'NAVSCI', 'BIOLCHEM', 'COGSCI', 'DATSCI']},
               {'icon_url': 'culture', 'subjects': ['AAS', 'WGS', 'RELIGION', 'REEES', 'NATIVEAM', 'PUBPOL', 'MUSEUMS', 'AMAS',
                                                    'MIDEAST', 'MENAS', 'AMCULT', 'LATINOAM', 'ISLAM', 'KRSTD', 'LACS', 'ANTHRCUL', 'ASIAN', 'CCS', 'CJS']},
               {'icon_url': 'finance', 'subjects': [
                   'ECON', 'ES', 'MUSMETH', 'PPE', 'RCCORE', 'RCSTP', 'STDABRD']},
               {'icon_url': 'history', 'subjects': [
                   'ANTHRARC', 'LING', 'RCIDIV', 'MEMS', 'ARCHAM', 'CATALAN', 'CSP', 'HISTART', 'HISTORY']},
               {'icon_url': 'math', 'subjects': ['APPHYS', 'STATS', 'PHYSICS', 'QMSS', 'NERS', 'NEURO',
                                                 'MICROBIOL', 'MATH', 'MFG', 'IOE', 'APPPHYS', 'BIOINF', 'BIOPHYS', 'BIOSTAT', 'CHEM']},
               {'icon_url': 'media', 'subjects': ['ARTDES', 'THTREMUS', 'RCMUSIC', 'RCARTS',
                                                  'RCDRAMA', 'RCHUMS', 'DIGITAL', 'PAT', 'FTVM', 'JAZZ', 'MUSICOL', 'MUSTHTRE']},
               {'icon_url': 'nature', 'subjects': ['ANATOMY', 'STS', 'PHYSIOL', 'NEUROSCI', 'MCDB',
                                                   'MACROMOL', 'ANTHRBIO', 'BIOLOGY', 'GEOG', 'BIOPHYS', 'CLIMATE', 'EARTH', 'EAS', 'ENVIRON']},
               {'icon_url': 'thought', 'subjects': ['ASTRO', 'THEORY', 'SOC', 'SPACE', 'PSYCH',
                                                    'PHIL', 'CLCIV', 'NURS', 'ORGSTUDY', 'CMPLXSYS', 'ENS', 'ENSCEN', 'HONORS', ]},
               {'icon_url': 'lang', 'subjects': ['ARABIC', 'ARMENIAN', 'YIDDISH', 'UKR', 'ROMLING', 'TURKISH', 'SPANISH', 'SLAVIC', 'ROMLANG', 'RUSSIAN', 'SCAND', 'RCLANG', 'MELANG', 'RCASL',
                                                 'PORTUG', 'POLISH', 'PERSIAN', 'ASIANLAN', 'LADINO', 'LATIN', 'JUDAIC', 'ITALIAN', 'FRENCH', 'BCS', 'GERMAN', 'GREEKMOD', 'HEBREW', 'GREEK', 'CZECH', 'DUTCH', 'ENGLISH']},
               ]
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        for update in updates:
            update_string = "( '" + update['subjects'][0] + "'"
            for i in range(1, len(update['subjects'])):
                update_string = update_string + \
                    ", '" + update['subjects'][i] + "'"
            update_string = update_string + ')'
            full_url = """'https://firebasestorage.googleapis.com/v0/b/collage-849c3.appspot.com/o/icons%2Ficon-""" + \
                update['icon_url'] + ".svg?alt=media'"
            update_icon = "UPDATE courses SET icon_url=" + \
                full_url + " WHERE class_topic IN " + update_string
            cursor.execute(update_icon)
    connection.commit()
    return jsonify(status='success'), 200


@collage.app.route('/api/courses/', methods=['GET'])
@jwt_required()
def getcourse():
    connection = collage.model.get_db()
    with connection.cursor(dictionary=True) as cursor:
        cursor.execute("""
                    SELECT * FROM courses LIMIT 10
                """)
        results = cursor.fetchall()
    return jsonify(query_results=results), 200


@collage.app.route('/api/student', methods=['GET'])
@jwt_required()
def get_user_stats():
    # verify_user()
    jwt_data = get_jwt()
    user_id = jwt_data['user_id']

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
    credits_completed = cursor.fetchone()['credits_completed']

    enrollment_date_query = """
        SELECT enrollment_date
        FROM users
        WHERE user_id = %s
    """
    cursor.execute(enrollment_date_query, (user_id,))
    enrollment_date = cursor.fetchone()['enrollment_date']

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
        'enrollment_date': enrollment_date,
        'registration_term': student_info['start_year'],
        'credits_completed': credits_completed
    }
    return jsonify(response)


@collage.app.route('/api/get-prof-pic', methods=['GET'])
@jwt_required()
def get_prof_pic():
    jwt_data = get_jwt()

    user_id = jwt_data.get("user_id")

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


@collage.app.route('/api/view-profile', methods=['POST'])
@jwt_required()
def view_profile():
    jwt_data = get_jwt()
    user_id = jwt_data['user_id']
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


@collage.app.route('/api/delete/', methods=['GET'])
def delete():
    conn = collage.model.get_db()

    # Create a cursor object
    cursor = conn.cursor()

    # Execute a query
    cursor.execute("DELETE FROM users WHERE email = %s",
                   ('jadensun@umich.edu',))
    conn.commit()
    conn.close()
    print('jaden deleted')
    return jsonify({"flag": "success"})


@collage.app.route('/collage/login')
def login_refresh():
    return flask.render_template('index.html')


@collage.app.route('/collage', defaults={'path': ''})
@collage.app.route('/collage/<path:path>')
def catch_refresh(path):
    return flask.render_template('index.html')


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
