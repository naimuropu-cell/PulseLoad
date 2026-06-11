from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi import WebSocket
from pydantic import BaseModel


import csv

from app.engine.load_engine import LoadEngine
from app.websocket.manager import manager
from app.database import cursor, conn
from app.sessions.session_manager import session_manager


from app.auth.auth_handler import (
    hash_password,
    verify_password,
    create_access_token
)

app = FastAPI(title="PulseLoad")

# 🔥 CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================================================
# 🔥 MODELS
# =====================================================

class TestRequest(BaseModel):

    urls: list[str]

    users: int

    method: str = "GET"

    headers: dict = {}

    body: dict = {}

class UserRequest(BaseModel):

    username: str

    password: str

# =====================================================
# 🔥 ROOT
# =====================================================

@app.get("/")
async def root():

    return {
        "message": "PulseLoad API Running"
    }

# =====================================================
# 🔥 AUTH
# =====================================================

@app.post("/register")
async def register(data: UserRequest):

    try:

        hashed_password = hash_password(
            data.password
        )

        cursor.execute("""

        INSERT INTO users (
            username,
            password
        )

        VALUES (?, ?)

        """, (

            data.username,
            hashed_password
        ))

        conn.commit()

        return {
            "message": "User created successfully"
        }

    except Exception as e:

        return {
            "message": "Username already exists",
            "error": str(e)
        }

@app.post("/login")
async def login(data: UserRequest):

    cursor.execute("""

    SELECT *
    FROM users
    WHERE username=?

    """, (

        data.username,
    ))

    user = cursor.fetchone()

    if not user:

        return {
            "message": "Invalid username"
        }

    valid = verify_password(

        data.password,

        user[2]
    )

    if not valid:

        return {
            "message": "Invalid password"
        }

    token = create_access_token({

        "sub": data.username
    })

    return {

        "message": "Login successful",

        "token": token
    }

# =====================================================
# 🔥 START TEST
# =====================================================

@app.post("/start-test")
async def start_test(data: TestRequest):

    # 🔥 CREATE SESSION
    test_id = session_manager.create_session({

        "urls": data.urls,

        "users": data.users,

        "method": data.method,

        "headers": data.headers,

        "body": data.body
    })

    try:

        # 🔥 LOAD ENGINE
        engine = LoadEngine(

            data.urls,

            data.users,

            data.method,

            data.headers,

            data.body,

            test_id
        )

        result = await engine.run()

        # 🔥 COMPLETE SESSION
        session_manager.complete_session(
            test_id,
            result
        )

        return {

            "message": "Test completed 🚀",

            "test_id": test_id,

            "result": result
        }

    except Exception as e:

        # 🔥 FAIL SESSION
        session_manager.fail_session(
            test_id,
            str(e)
        )

        return {

            "message": "Test failed",

            "test_id": test_id,

            "error": str(e)
        }

# =====================================================
# 🔥 WEBSOCKET
# =====================================================

@app.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket
):

    await manager.connect(websocket)

    try:

        while True:

            await websocket.receive_text()

    except:

        manager.disconnect(websocket)

# =====================================================
# 🔥 HISTORY
# =====================================================

@app.get("/history")
async def get_history():

    cursor.execute("""

    SELECT *
    FROM test_history
    ORDER BY id DESC

    """)

    rows = cursor.fetchall()

    history = []

    for row in rows:

        history.append({

            "id": row[0],

            "url": row[1],

            "users": row[2],

            "success": row[3],

            "failed": row[4],

            "avg_response": row[5],

            "total_time": row[6]
        })

    return history

# =====================================================
# 🔥 REPORT
# =====================================================

@app.post("/generate-report")
async def generate_report(data: dict):

    file_path = "PulseLoad_Report.txt"

    with open(

        file_path,

        "w",

        encoding="utf-8"

    ) as file:

        file.write(
            "PulseLoad Test Report\n"
        )

        file.write(
            "=====================\n\n"
        )

        for key, value in data.items():

            file.write(
                f"{key}: {value}\n"
            )

    return FileResponse(

        path=file_path,

        filename="PulseLoad_Report.txt",

        media_type="text/plain"
    )

# =====================================================
# 🔥 CSV EXPORT
# =====================================================

@app.get("/export-csv")
async def export_csv():

    file_path = "test_history.csv"

    cursor.execute("""

    SELECT *
    FROM test_history
    ORDER BY id DESC

    """)

    rows = cursor.fetchall()

    with open(

        file_path,

        mode="w",

        newline="",

        encoding="utf-8"

    ) as file:

        writer = csv.writer(file)

        writer.writerow([

            "ID",

            "URL",

            "Users",

            "Success",

            "Failed",

            "Avg Response",

            "Total Time"
        ])

        for row in rows:

            writer.writerow(row)

    return FileResponse(

        path=file_path,

        filename="PulseLoad_History.csv",

        media_type="text/csv"
    )

# =====================================================
# 🔥 SESSIONS
# =====================================================

@app.get("/sessions")
async def get_sessions():

    return session_manager.get_all_sessions()

@app.get("/sessions/{test_id}")
async def get_single_session(
    test_id: str
):

    session = session_manager.get_session(
        test_id
    )

    if not session:

        return {
            "message": "Session not found"
        }

    return session

# =====================================================
# 🔥 CANCEL TEST
# =====================================================

@app.post("/cancel-test/{test_id}")
async def cancel_test(
    test_id: str
):

    cancelled = session_manager.cancel_session(
        test_id
    )

    if cancelled:

        return {
            "message": "Test cancelled"
        }

    return {
        "message": "Test not found"
    }