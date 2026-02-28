from flask import Blueprint, request, jsonify
from models.user_model import create_user
from validators.schemas import validate_user

user_bp = Blueprint("users", __name__)

@user_bp.route("/users", methods=["POST"])
def add_user():
    data = request.json

    try:
        validate_user(data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

    user = create_user(data["name"])
    return jsonify(user), 201