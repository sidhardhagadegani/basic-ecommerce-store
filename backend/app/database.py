import sqlite3
import os

def get_db_path():
    # Resolve the database path relative to this file
    # This file is in /backend/app/database.py
    # The database is in /database/ecommerce.db
    current_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.abspath(os.path.join(current_dir, "..", ".."))
    return os.path.join(project_root, "database", "ecommerce.db")

def get_db_connection():
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row  # Returns dict-like rows
    return conn
