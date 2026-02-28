from flask import Blueprint, request, jsonify
from models.expense_model import create_expense
from validators.schemas import validate_expense

expense_bp = Blueprint("expenses", __name__)

@expense_bp.route("/expenses", methods=["POST"])
def add_expense():
    data = request.json

    try:
        validate_expense(data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

    expense = create_expense(
        data["group_id"],
        data["paid_by"],
        data["amount"],
        data.get("description")
    )

    return jsonify(expense), 201