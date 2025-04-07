"""Database setup."""

from flask import g
import mysql.connector
import collage_server as collage
import os
import redis
from dotenv import load_dotenv

load_dotenv()

def get_db():
    """This function can be called when trying to access the database."""
    if 'db' not in g or not g.db.is_connected():
        g.db = mysql.connector.connect(
            host=os.getenv("DB_HOST"),
            port=os.getenv("DB_PORT"),
            user=os.getenv('DB_USER'),
            password=os.getenv('DB_PASSWORD'),
            database=os.getenv('DB_DATABASE'),
            auth_plugin='mysql_native_password'
        )
    return g.db


def get_redis():
    """This function can be called when trying to access the redis caching."""
    try:
        # Get Redis connection details from environment variables
        redis_host = os.environ.get('REDIS_HOST')
        redis_port = int(os.environ.get('REDIS_PORT', 25061))
        redis_username = os.environ.get('REDIS_USERNAME', 'default')
        redis_password = os.environ.get('REDIS_PASSWORD', '')

        # print(f"Attempting connection to Redis at {redis_host}:{redis_port}")

        # Create Redis connection with parameters that were confirmed working
        redis_client = redis.Redis(
            host=redis_host,
            port=redis_port,
            username=redis_username,
            password=redis_password,
            ssl=True,
            decode_responses=False
        )
        # Test the connection
        redis_client.ping()
        # print("Successfully connected to Redis")
    except Exception as e:
        print(f"Error initializing Redis: {str(e)}")
        # Fallback to a dummy client that will simply pass through without caching
        class DummyRedis:
            def get(self, key):
                return None

            def setex(self, key, exp, val):
                pass
        redis_client = DummyRedis()
        # print("Using dummy Redis client (caching disabled)")
    return redis_client


@collage.app.teardown_appcontext
def close_db(e=None):
    db = g.pop('db', None)

    if db is not None and db.is_connected():
        db.close()
