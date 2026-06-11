import asyncio
import time
import httpx

from app.websocket.manager import manager
from app.database import cursor, conn
from app.sessions.session_manager import session_manager

class LoadEngine:

    def __init__(
        self,
        urls,
        users,
        method="GET",
        headers={},
        body={},
        test_id=None
    ):

        self.urls = urls

        self.users = users

        self.method = method

        self.headers = headers

        self.body = body

        self.test_id = test_id

        self.success = 0

        self.failed = 0

        self.response_times = []

        self.total_requests = 0

        self.peak_response = 0

    # =====================================================
    # 🔥 SINGLE REQUEST
    # =====================================================

    async def hit_url(
        self,
        client,
        url
    ):

        # 🔥 CANCEL CHECK
        if self.test_id:

            if session_manager.is_cancelled(
                self.test_id
            ):

                return

        start = time.time()

        try:

            # 🔥 REQUEST METHODS
            if self.method == "GET":

                response = await client.get(
                    url,
                    headers=self.headers
                )

            elif self.method == "POST":

                response = await client.post(
                    url,
                    headers=self.headers,
                    json=self.body
                )

            elif self.method == "PUT":

                response = await client.put(
                    url,
                    headers=self.headers,
                    json=self.body
                )

            elif self.method == "DELETE":

                response = await client.delete(
                    url,
                    headers=self.headers
                )

            else:

                response = await client.get(
                    url,
                    headers=self.headers
                )

            end = time.time()

            response_time = round(
                end - start,
                4
            )

            self.response_times.append(
                response_time
            )

            self.total_requests += 1

            # 🔥 PEAK RESPONSE
            if response_time > self.peak_response:

                self.peak_response = response_time

            # 🔥 SUCCESS / FAIL
            if response.status_code < 400:

                self.success += 1

            else:

                self.failed += 1

        except Exception:

            self.failed += 1

            self.total_requests += 1

    # =====================================================
    # 🔥 RUN ENGINE
    # =====================================================

    async def run(self):

        start_time = time.time()

        async with httpx.AsyncClient(
            timeout=20
        ) as client:

            tasks = []

            for i in range(self.users):

                # 🔥 CANCEL CHECK
                if self.test_id:

                    if session_manager.is_cancelled(
                        self.test_id
                    ):

                        break

                for url in self.urls:

                    tasks.append(

                        self.hit_url(
                            client,
                            url
                        )
                    )

            await asyncio.gather(
                *tasks,
                return_exceptions=True
            )

        total_time = round(

            time.time() - start_time,

            2
        )

        avg_response = 0

        if self.response_times:

            avg_response = round(

                sum(self.response_times)
                /
                len(self.response_times),

                4
            )

        rps = 0

        if total_time > 0:

            rps = round(

                self.total_requests
                /
                total_time,

                2
            )

        # 🔥 DATABASE SAVE
        try:

            cursor.execute("""

            INSERT INTO test_history (

                url,

                users,

                success,

                failed,

                avg_response,

                total_time

            )

            VALUES (?, ?, ?, ?, ?, ?)

            """, (

                ", ".join(self.urls),

                self.users,

                self.success,

                self.failed,

                avg_response,

                total_time
            ))

            conn.commit()

        except Exception as e:

            print("DB ERROR:", e)

        # =====================================================
        # 🔥 FINAL WEBSOCKET UPDATE
        # =====================================================

        try:

            await manager.broadcast({

                "success": self.success,

                "failed": self.failed,

                "avg_response": avg_response,

                "peak_response": self.peak_response,

                "total_requests": self.total_requests,

                "rps": rps,

                "running": False
            })

        except Exception as e:

            print("WEBSOCKET ERROR:", e)

        return {

            "success": self.success,

            "failed": self.failed,

            "avg_response_time": avg_response,

            "peak_response": self.peak_response,

            "total_requests": self.total_requests,

            "total_time": total_time,

            "rps": rps
        }