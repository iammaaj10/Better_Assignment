from db import get_connection

def create_expense(group_id, paid_by, amount, description):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO expenses (group_id, paid_by, amount, description)
        VALUES (%s, %s, %s, %s)
        RETURNING *
    """, (group_id, paid_by, amount, description))

    expense = cur.fetchone()
    conn.commit()
    conn.close()
    return expense