from db import get_connection

def create_user(name):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        "INSERT INTO users (name) VALUES (%s) RETURNING *",
        (name,)
    )

    user = cur.fetchone()
    conn.commit()
    conn.close()
    return user