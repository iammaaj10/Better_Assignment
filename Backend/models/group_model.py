from db import get_connection

def create_group(name):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        "INSERT INTO groups (name) VALUES (%s) RETURNING *",
        (name,)
    )

    group = cur.fetchone()
    conn.commit()
    conn.close()
    return group

def add_member(group_id, user_id):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        "INSERT INTO group_members (group_id, user_id) VALUES (%s, %s)",
        (group_id, user_id)
    )

    conn.commit()
    conn.close()