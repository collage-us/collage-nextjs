import json, os
from firebase_admin import credentials, auth, initialize_app
from dotenv import load_dotenv

load_dotenv()

# Load credentials from environment variable or JSON file
cred = credentials.Certificate(json.loads(os.environ['FIREBASE_CONFIG']))

initialize_app(cred, { "storageBucket": "collage-849c3.appspot.com" })