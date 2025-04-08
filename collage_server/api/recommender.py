import flask
from flask import jsonify, request
import collage_server as collage
from flask_jwt_extended import jwt_required, get_jwt
from firebase_admin import storage
from sklearn.feature_extraction.text import TfidfVectorizer
from collage_server.api.pdf_parser import extract_text_from_pdf
from collage_server.api.main import firebase_jwt_required
import json


# Redis cache expiry time (1 week in seconds)
KEYWORDS_CACHE_EXPIRY = 60 * 60 * 24 * 7
# Search results cache expiry time (1 day in seconds)
SEARCH_RESULTS_CACHE_EXPIRY = 60 * 60 * 24


def extract_keywords_from_resume(file_path):
    """
    Extract keywords from a resume PDF using PyPDF2 and TF-IDF.

    Args:
        file_path (str): Path to the resume PDF.

    Returns:
        list: List of extracted keywords.
    """
    # Extract text from the PDF
    text = extract_text_from_pdf(file_path)

    if not text.strip():
        raise ValueError("No text could be extracted from the PDF.")

    vectorizer = TfidfVectorizer(max_features=30, stop_words='english')
    tfidf_matrix = vectorizer.fit_transform([text])
    feature_names = vectorizer.get_feature_names_out()

    # Use the TF-IDF scores to sort keywords
    # Get scores for the single document
    tfidf_scores = tfidf_matrix.toarray()[0]
    keywords_with_scores = sorted(
        zip(feature_names, tfidf_scores),
        key=lambda x: x[1],
        reverse=True
    )

    keywords = [word for word, score in keywords_with_scores]
    return keywords


def update_user_keywords(user_info: dict):
    connection = collage.model.get_db()
    uid = user_info.get("uid")
    user_id = user_info.get("db_user_id")

    if not uid:
        print("Error: UID not found in user_info")
        return ""

    # Try to get keywords from Redis cache first
    redis_client = collage.model.get_redis()
    cache_key = f"keywords:{uid}"

    try:
        cached_keywords = redis_client.get(cache_key)
        if cached_keywords:
            return cached_keywords.decode('utf-8')
    except Exception as redis_error:
        print(f"Redis cache error: {str(redis_error)}")

    # If not in cache, extract keywords from resume
    # Fetch and parse the resume
    resume_path = f"users/{uid}/resume.pdf"
    bucket = storage.bucket("collage-849c3.appspot.com")
    blob = bucket.blob(resume_path)

    if not blob.exists():
        print(f"Warning: resume not found for user {uid}")
        return ""

    temp_path = f"/tmp/{uid}_resume.pdf"
    blob.download_to_filename(temp_path)

    user_keywords = extract_keywords_from_resume(temp_path)
    keywords_str = ','.join(user_keywords)

    # Store in Redis cache
    try:
        redis_client.setex(cache_key, KEYWORDS_CACHE_EXPIRY, keywords_str)
    except Exception as redis_error:
        print(f"Redis cache storage error: {str(redis_error)}")

    return keywords_str


def calculate_similarity(user_keywords, course_keywords):
    # Normalize to lowercase for case-insensitive matching
    user_keywords_set = {keyword.lower() for keyword in user_keywords}

    # Tokenize course keywords into words or subwords, and normalize to lowercase
    course_words = set()
    for phrase in course_keywords:
        words = phrase.lower().split()  # Convert to lowercase and split
        course_words.update(words)

    # Compute overlap with subword matching
    overlap = sum(1 for user_word in user_keywords_set if any(
        user_word in course_word for course_word in course_words))
    # total = len(user_keywords_set)

    if (overlap >= 2):
        return 1
    elif (overlap == 1):
        return 0.5
    else:
        return 0


@collage.app.route('/api/search', methods=['POST'])
@firebase_jwt_required
def search_with_filters():
    connection = collage.model.get_db()  # Open DB
    data = flask.request.get_json()

    if data is None:
        return jsonify({"error": "Invalid or missing JSON body"}), 400

    user_major = data.get('user_major', '').lower()
    # filters = data.get('filters', [])
    search_string = data.get('search_string', "").lower()
    # print("🔎 Extracted Fields:", {"user_major": user_major, "filters": filters, "search_string": search_string})

    # Get user info for caching
    user_info = request.user
    uid = user_info.get('uid')

    # Try to get search results from Redis cache first
    if uid and search_string:
        redis_client = collage.model.get_redis()
        search_cache_key = f"search_results:{uid}:{search_string}"

        try:
            cached_results = redis_client.get(search_cache_key)
            if cached_results:
                print(
                    f"Search results for '{search_string}' retrieved from cache for user {uid}")
                return json.loads(cached_results.decode('utf-8')), 200
        except Exception as redis_error:
            print(f"Redis cache error for search results: {str(redis_error)}")

    # # Build filters into the SQL query
    # filter_class_conditions = []
    # filter_credit_conditions = []

    # for filter_item in filters:
    #     if filter_item.startswith('s'):  # Subject filter
    #         subject = filter_item[1:]
    #         filter_class_conditions.append(f"class_topic = '{subject}'")
    #     elif filter_item.startswith('c'):  # Credit hours filter
    #         credit_hour = filter_item[1:]
    #         credit_hour = int(credit_hour.split()[0])
    #         filter_credit_conditions.append(f"credit_hours = {credit_hour}")

    # class_clause = f"({' OR '.join(filter_class_conditions)})" if filter_class_conditions else ""
    # credit_clause = f"({' OR '.join(filter_credit_conditions)})" if filter_credit_conditions else ""

    # Add search_string condition
    search_conditions = []
    if search_string:
        search_conditions.append(
            f"LOWER(c.course_code) LIKE '%{search_string}%'")
        search_conditions.append(
            f"LOWER(c.course_name) LIKE '%{search_string}%'")
        for i in range(1, 6):
            search_conditions.append(
                f"LOWER(c.tag_{i}) LIKE '%{search_string}%'")

    search_clause = f"({' OR '.join(search_conditions)})" if search_conditions else ""

    # Combine all conditions
    where_conditions = []
    # if class_clause:
    #     where_conditions.append(class_clause)
    # if credit_clause:
    #     where_conditions.append(credit_clause)
    if search_clause:
        where_conditions.append(search_clause)

    where_clause = f"WHERE {' AND '.join(where_conditions)}" if where_conditions else ""

    # Query to retrieve course details along with the count of users who saved each course
    query = f"""
        SELECT
            c.course_id, c.course_code, c.credit_hours, c.topic_description, c.course_name, c.class_topic, c.req_name, c.icon_url,
            c.total_rating, c.num_ratings, c.tag_1, c.tag_2, c.tag_3, c.tag_4, c.tag_5, c.num_saves
        FROM courses c
        {where_clause}
        GROUP BY c.course_id
    """
    # print("📄 Final SQL Query:", query)  # Check SQL query

    final_agg = []

    with connection.cursor(dictionary=True) as cursor:
        cursor.execute(query)
        results = cursor.fetchall()
        # get courses for the current user's major to tag the classes
        # check number of saves on a course for availability
        # career relevance can be if the school of a course matches that of the major
        # check friends as well
        user_info = request.user
        if 'db_user_id' in user_info:
            user_id = user_info['db_user_id']
        else:
            return jsonify({"error": "db_user_id not found"}), 400

        cursor.execute(
            "SELECT major, college from users WHERE user_id=%s", (user_id,))
        user_ed = cursor.fetchone()
        user_majors = user_ed['major'].split(',')
        user_school = user_ed['college']
        major_query = """SELECT mr.course_id FROM majors m, major_requirements mr
                      WHERE m.major_id=mr.major_id and ("""
        for i, major in enumerate(user_majors):
            if i > 0:
                major_query = major_query + " OR "
            major_query = major_query + "m.major_name LIKE '%" + major.strip() + "%'"
        major_query = major_query + ")"

        cursor.execute(major_query)
        found_classes = cursor.fetchall()
        major_reqs = set([x['course_id'] for x in found_classes])
        if not results:
            # Handle empty query results
            return jsonify({"error": "No results found"}), 404

        cursor.execute(
            "SELECT followed_id from connections "
            "WHERE follower_id=%s AND relationship='following'", (user_id,))
        common_courses = set({})
        followed_users = cursor.fetchall()
        for user in followed_users:
            cursor.execute(
                "SELECT course_id from saved_courses_current WHERE user_id=%s", (user['followed_id'],))
            courses = cursor.fetchall()
            for course in courses:
                common_courses.add(course['course_id'])
            cursor.execute(
                "SELECT course_id from saved_courses_planned WHERE user_id=%s", (user['followed_id'],))
            courses = cursor.fetchall()
            for course in courses:
                common_courses.add(course['course_id'])

        with connection.cursor(dictionary=True) as cursor:
            user_keywords = update_user_keywords(request.user)
            if user_keywords:
                user_keywords = user_keywords.split(',')

        for item in results:
            if item['course_id'] in major_reqs:
                item['major'] = True
            topic_desc = item['topic_description'].lower()
            school = user_school.lower()
            if user_school and (topic_desc in school or school in topic_desc):
                item['career'] = True
            if item['course_id'] in common_courses:
                item['friends'] = True
            course_tags = [item[f'tag_{str(i)}'] for i in range(
                1, 6) if item[f'tag_{str(i)}']]
            item['tags'] = course_tags

            item['rating'] = 0
            if item['num_ratings'] != 0:
                item['rating'] = item['total_rating'] / item['num_ratings']

            semantic_score = calculate_similarity(user_keywords, course_tags)
            max_saves = max([r['num_saves']
                            for r in results]) if results else 1
            save_score = item['num_saves'] / max_saves if max_saves > 0 else 0

            semantic_weight = 0.5
            rating_weight = 0.3
            save_weight = 1 - semantic_weight - rating_weight

            # Base rating of 50 points + weighted distribution of remaining 50 points
            # So that no classes are below 50% match
            item['percent_match'] = round(50 + (
                semantic_weight * semantic_score +
                rating_weight * (item['rating'] / 5) +
                save_weight * save_score
            ) * 50)

            credit_hours_str = item['credit_hours']

            if '-' in credit_hours_str:
                start_str, end_str = credit_hours_str.split('-')
                start_val = int(float(start_str))
                end_val = int(float(end_str))
                item['credit_hours'] = f"{start_val}-{end_val}"
                color_val = end_val
            else:
                color_val = int(float(credit_hours_str))
                item['credit_hours'] = str(color_val)

            if color_val == 1:
                item['icon_color'] = '#F1D5A9'
                item['header_color'] = '#FFF9EF'
                item['credit_color'] = '#FFE6C1'
            elif color_val == 2:
                item['icon_color'] = '#7AAB85'
                item['header_color'] = '#E7FFEC'
                item['credit_color'] = '#B8FFC8'
            elif color_val == 3:
                item['icon_color'] = '#85A1EB'
                item['header_color'] = '#EFF4FF'
                item['credit_color'] = '#C2D7FE'
            elif color_val >= 4:
                item['icon_color'] = '#C55F5F'
                item['header_color'] = '#FFE8E8'
                item['credit_color'] = '#F79696'

            final_agg.append(item)

    final_agg.sort(key=lambda x: x['percent_match'], reverse=True)

    response_data = {
        "results": final_agg
    }

    # Cache the search results
    if uid and search_string:
        try:
            redis_client = collage.model.get_redis()
            search_cache_key = f"search_results:{uid}:{search_string}"
            redis_client.setex(
                search_cache_key,
                SEARCH_RESULTS_CACHE_EXPIRY,
                json.dumps(response_data)
            )
            print(
                f"Search results for '{search_string}' stored in cache for user {uid}")
        except Exception as redis_error:
            print(
                f"Redis cache storage error for search results: {str(redis_error)}")

    response = jsonify(response_data)
    response.headers.add("Access-Control-Allow-Origin",
                         "http://localhost:3000")
    return response, 200
