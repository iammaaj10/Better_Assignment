def validate_user(data):
    if "name" not in data:
        raise ValueError("Name is required")

def validate_group(data):
    if "name" not in data:
        raise ValueError("Group name is required")

def validate_expense(data):
    required = ["group_id", "paid_by", "amount"]
    for field in required:
        if field not in data:
            raise ValueError(f"{field} is required")

    if float(data["amount"]) <= 0:
        raise ValueError("Amount must be positive")