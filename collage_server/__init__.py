"""Collage package initializer."""
import flask
import os
import collage_server

# app is a single object used by all the code modules in this package
app = flask.Flask(__name__, static_folder=None)

# Read settings from config module (collage/config.py)
app.config.from_object('collage_server.config')

app.config.from_envvar('COLLAGE_SETTINGS', silent=True)

app.secret_key = os.environ.get("FLASK_SECRET_KEY", "your_secret_key")

def create_app():
    return app

import collage_server.server
import collage_server.model
import collage_server.firebase
import collage_server.agent
