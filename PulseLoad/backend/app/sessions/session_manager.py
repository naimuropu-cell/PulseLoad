import uuid

from datetime import datetime

class SessionManager:

    def __init__(self):

        self.active_tests = {}

    # 🔥 CREATE SESSION
    def create_session(self, data):

        test_id = str(uuid.uuid4())

        self.active_tests[test_id] = {

            "id": test_id,

            "status": "RUNNING",

            "cancelled": False,

            "start_time": datetime.now().strftime(
                "%Y-%m-%d %H:%M:%S"
            ),

            "end_time": None,

            "data": data,

            "result": None
        }

        return test_id

    # 🔥 COMPLETE SESSION
    def complete_session(
        self,
        test_id,
        result
    ):

        if test_id in self.active_tests:

            self.active_tests[test_id]["status"] = "COMPLETED"

            self.active_tests[test_id]["end_time"] = datetime.now().strftime(
                "%Y-%m-%d %H:%M:%S"
            )

            self.active_tests[test_id]["result"] = result

    # 🔥 FAIL SESSION
    def fail_session(
        self,
        test_id,
        error
    ):

        if test_id in self.active_tests:

            self.active_tests[test_id]["status"] = "FAILED"

            self.active_tests[test_id]["end_time"] = datetime.now().strftime(
                "%Y-%m-%d %H:%M:%S"
            )

            self.active_tests[test_id]["result"] = {
                "error": error
            }

    # 🔥 CANCEL SESSION
    def cancel_session(
        self,
        test_id
    ):

        if test_id in self.active_tests:

            self.active_tests[test_id]["cancelled"] = True

            self.active_tests[test_id]["status"] = "CANCELLED"

            self.active_tests[test_id]["end_time"] = datetime.now().strftime(
                "%Y-%m-%d %H:%M:%S"
            )

            return True

        return False

    # 🔥 CHECK CANCELLED
    def is_cancelled(
        self,
        test_id
    ):

        if test_id in self.active_tests:

            return self.active_tests[test_id]["cancelled"]

        return False

    # 🔥 GET ALL
    def get_all_sessions(self):

        return list(
            self.active_tests.values()
        )

    # 🔥 GET ONE
    def get_session(
        self,
        test_id
    ):

        return self.active_tests.get(
            test_id
        )

# 🔥 GLOBAL INSTANCE
session_manager = SessionManager()