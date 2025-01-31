import json, os
import firebase_admin
from firebase_admin import credentials, auth, initialize_app

# Load credentials from environment variable or JSON file
cred = credentials.Certificate(json.loads(os.environ['FIREBASE_CONFIG']))

initialize_app(cred, { "storageBucket": "collage-849c3.appspot.com" })