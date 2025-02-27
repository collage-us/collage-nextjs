import os
import flask
from flask import jsonify, request
import collage_server as collage
from dotenv import load_dotenv
from flask_jwt_extended import create_access_token, jwt_required, JWTManager, jwt_required, set_access_cookies
from flask_cors import CORS
from firebase_admin import auth
from itsdangerous import URLSafeSerializer, BadData
from datetime import datetime, timedelta, timezone
from functools import wraps
from collage_server.firebase import auth
from collage_server.server.main import firebase_jwt_required

@collage.app.route('/api/show-tables/', methods=['GET'])
@firebase_jwt_required
def show_tables():
    conn = collage.model.get_db()

    # Create a cursor object
    cursor = conn.cursor()
    try:
        # Try selecting from the table (limit 1 row)
        cursor.execute("Show TABLES")
        # If no exception is raised, the table exists.
        result = cursor.fetchall()
        return jsonify({"flag": "success", "data": result})
    except Exception as e:
        return jsonify({"flag": "error", "message": str(e)}), 500
    finally:
        conn.close()

@collage.app.route('/api/post-thread', methods=['POST'])
@firebase_jwt_required
def post_thread():
    user_info = request.user
    request_data = request.get_json()

    user_id = user_info.get("db_user_id")
    content = request_data.get("content")
    course_id = request_data.get("course_id")

    # do the checks in frontend for content so that they can't abuse submit an empty string
    if not course_id or not user_id or not content:
        return jsonify({"error": "Missing required fields"}), 400

    conn = collage.model.get_db()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            INSERT INTO threads (course_id, user_id, content)
            VALUES (%s, %s, %s)
            """, (course_id, user_id, content)
        )
        conn.commit()
        return jsonify({"message": "Comment added successfully"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()

@collage.app.route('/api/threads/<int:course_id>', methods=['GET'])
@firebase_jwt_required
def get_threads_for_course(course_id):
    conn = collage.model.get_db()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            SELECT thread_id, course_id, user_id, content, created_at, updated_at 
            FROM threads 
            WHERE course_id = %s 
            ORDER BY created_at DESC
            """, (course_id,)
        )
        rows = cursor.fetchall()
        threads = []
        for row in rows:
            thread = {
                "thread_id": row[0],
                "course_id": row[1],
                "user_id": row[2],
                "content": row[3],
                # Convert timestamps to a serializable string format if necessary
                "created_at": row[4].isoformat() if row[4] else None,
                "updated_at": row[5].isoformat() if row[5] else None,
            }
            threads.append(thread)
        return jsonify({"threads": threads})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()