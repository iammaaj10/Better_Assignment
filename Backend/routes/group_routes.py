from flask import Blueprint, request, jsonify
from models.group_model import create_group, add_member
from services.balance_service import calculate_balances
from validators.schemas import validate_group
from db import get_connection  # ← ADD THIS

group_bp = Blueprint("groups", __name__)

@group_bp.route("/groups", methods=["POST"])
def add_group():
    data = request.json
    try:
        validate_group(data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

    group = create_group(data["name"])
    return jsonify(group), 201

@group_bp.route("/groups/<int:group_id>/members", methods=["POST"])
def add_group_member(group_id):
    data = request.json
    add_member(group_id, data["user_id"])
    return jsonify({"message": "Member added"}), 201

@group_bp.route("/groups/<int:group_id>/members", methods=["GET"])
def get_group_members(group_id):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT gm.user_id, u.name
        FROM group_members gm
        JOIN users u ON u.id = gm.user_id
        WHERE gm.group_id = %s
    """, (group_id,))
    members = cur.fetchall()
    conn.close()
    return jsonify(members)

@group_bp.route("/groups/<int:group_id>/balances", methods=["GET"])
def get_balances(group_id):
    balances = calculate_balances(group_id)
    return jsonify(balances)