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
from collage_server.api.main import firebase_jwt_required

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
    course_name = request_data.get("course_name")

    # do the checks in frontend for content so that they can't abuse submit an empty string
    if not course_id or not user_id or not content:
        return jsonify({"error": "Missing required fields"}), 400
    conn = collage.model.get_db()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            SELECT *
            FROM users
            WHERE user_id = %s
            """, (user_id,)
        )
        db_user_info = cursor.fetchone()

        if not db_user_info:
            return jsonify({"error": "User not found"}), 404

        cursor.execute(
            """
            INSERT INTO threads (course_id, user_id, full_name, profile_img_url, content)
            VALUES (%s, %s, %s, %s, %s)
            """, (course_id, user_id, db_user_info[2], db_user_info[13], content,)
        )
        thread_id = cursor.lastrowid
        conn.commit()

        # update actions
        try:
            with conn.cursor(dictionary=True) as cursor:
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
                    conn.commit()

                # insert new action
                query = """
                    INSERT INTO actions (user_id, action_type, action_key, course_name)
                    VALUES (%s, 'comment', %s, %s)
                """
                cursor.execute(query, (user_id, course_id, course_name))
                conn.commit()

        except Exception as e:
            print(f"Error logging thread upload action: {e}")

        return jsonify({"message": "Thread added successfully"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()

@collage.app.route('/api/fetch-threads/<int:course_id>', methods=['GET'])
@firebase_jwt_required
def get_threads_for_course(course_id):
    user_info = request.user
    db_user_id = user_info.get("db_user_id")

    conn = collage.model.get_db()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            SELECT thread_id, course_id, user_id, full_name, profile_img_url, content, created_at, updated_at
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
                "full_name": row[3],
                "profile_img_url": row[4],
                "content": row[5],
                "created_at": row[6].isoformat() if row[4] else None,
                "updated_at": row[7].isoformat() if row[5] else None,
            }
            if row[2] == db_user_id:
                thread["delete"] = True
            threads.append(thread)
        return jsonify({"threads": threads}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()

@collage.app.route('/api/delete-thread/<int:thread_id>', methods=['DELETE'])
@firebase_jwt_required
def delete_thread(thread_id):
    user_info = request.user
    db_user_id = user_info.get("db_user_id")

    if not db_user_id:
        return jsonify({"error": "Unauthorized"}), 401

    conn = collage.model.get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT user_id FROM threads WHERE thread_id = %s", (thread_id,))
        row = cursor.fetchone()
        if not row:
            return jsonify({"error": "Thread not found"}), 404

        thread_owner_id = row[0]

        if thread_owner_id != db_user_id:
            return jsonify({"error": "Forbidden"}), 403

        cursor.execute("DELETE FROM threads WHERE thread_id = %s", (thread_id,))
        conn.commit()

        return jsonify({"message": "Thread deleted successfully"}), 200

    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()