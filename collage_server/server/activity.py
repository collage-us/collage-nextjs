
from flask import request, jsonify
import flask
import collage_server as collage
from flask_jwt_extended import jwt_required, get_jwt
from collage_server.firebase import auth
from collage_server.server.main import firebase_jwt_required

