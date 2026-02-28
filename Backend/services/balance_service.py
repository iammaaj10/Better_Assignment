from db import get_connection

def calculate_balances(group_id):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        "SELECT user_id FROM group_members WHERE group_id=%s",
        (group_id,)
    )
    members = [m["user_id"] for m in cur.fetchall()]

    if not members:
        return {}

    balances = {m: 0 for m in members}

    cur.execute(
        "SELECT paid_by, amount FROM expenses WHERE group_id=%s",
        (group_id,)
    )
    expenses = cur.fetchall()

    total_members = len(members)

    for exp in expenses:
        share = float(exp["amount"]) / total_members
        balances[exp["paid_by"]] += float(exp["amount"])
        for m in members:
            balances[m] -= share

    conn.close()
    return balances