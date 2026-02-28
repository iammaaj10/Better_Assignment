import psycopg2
from psycopg2.extras import RealDictCursor
from config import DATABASE_CONFIG

def get_connection():
    return psycopg2.connect(
        cursor_factory=RealDictCursor,
        **DATABASE_CONFIG
    )