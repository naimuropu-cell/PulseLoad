import sqlite3


# CREATE DATABASE CONNECTION
conn = sqlite3.connect(
    "pulseload.db",
    check_same_thread=False
)

cursor = conn.cursor()


# CREATE TABLE
cursor.execute("""
CREATE TABLE IF NOT EXISTS test_history (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    url TEXT,
    users INTEGER,

    success INTEGER,
    failed INTEGER,

    avg_response REAL,
    total_time REAL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
""")

conn.commit()
# 🔥 USERS TABLE
cursor.execute("""

CREATE TABLE IF NOT EXISTS users (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    username TEXT UNIQUE,

    password TEXT

)

""")

conn.commit()
cursor.execute("DELETE FROM users")
conn.commit()