import { useEffect, useState } from "react";

import axios from "axios";

export default function Sessions() {

  const [sessions, setSessions] = useState<any[]>([]);

  // 🔥 FETCH
  const fetchSessions = async () => {

    try {

      const res = await axios.get(
        "http://127.0.0.1:8000/sessions"
      );

      setSessions(res.data);

    } catch (err) {

      console.log(err);

    }
  };

  // 🔥 AUTO REFRESH
  useEffect(() => {

    fetchSessions();

    const interval = setInterval(() => {

      fetchSessions();

    }, 3000);

    return () => clearInterval(interval);

  }, []);

  // 🔥 CANCEL TEST
  const cancelTest = async (
    testId: string
  ) => {

    try {

      await axios.post(
        `http://127.0.0.1:8000/cancel-test/${testId}`
      );

      fetchSessions();

    } catch (err) {

      console.log(err);

    }
  };

  return (

    <div className="text-white">

      <h1 className="text-5xl font-bold mb-10">
        Active Test Sessions
      </h1>

      <div className="bg-black p-6 rounded-xl overflow-auto">

        <table className="w-full">

          <thead>

            <tr className="border-b border-gray-700">

              <th className="p-4 text-left">
                Test ID
              </th>

              <th className="p-4 text-left">
                URLs
              </th>

              <th className="p-4">
                Users
              </th>

              <th className="p-4">
                Status
              </th>

              <th className="p-4">
                Start Time
              </th>

              <th className="p-4">
                End Time
              </th>

              <th className="p-4">
                Action
              </th>

            </tr>

          </thead>

          <tbody>

            {sessions.map((session) => (

              <tr
                key={session.id}
                className="border-b border-gray-800 hover:bg-gray-900"
              >

                {/* TEST ID */}
                <td className="p-4">

                  <div className="max-w-xs break-all text-blue-400">
                    {session.id}
                  </div>

                </td>

                {/* URL */}
                <td className="p-4">

                  <div className="max-w-sm break-all">

                    {session.data.urls.join(", ")}

                  </div>

                </td>

                {/* USERS */}
                <td className="p-4 text-center">

                  {session.data.users}

                </td>

                {/* STATUS */}
                <td className="p-4 text-center">

                  {session.status === "RUNNING" && (

                    <span className="bg-yellow-500 text-black px-3 py-1 rounded font-bold">
                      RUNNING
                    </span>

                  )}

                  {session.status === "COMPLETED" && (

                    <span className="bg-green-500 text-black px-3 py-1 rounded font-bold">
                      COMPLETED
                    </span>

                  )}

                  {session.status === "FAILED" && (

                    <span className="bg-red-500 text-black px-3 py-1 rounded font-bold">
                      FAILED
                    </span>

                  )}

                  {session.status === "CANCELLED" && (

                    <span className="bg-gray-500 text-black px-3 py-1 rounded font-bold">
                      CANCELLED
                    </span>

                  )}

                </td>

                {/* START */}
                <td className="p-4 text-center text-gray-300">

                  {session.start_time}

                </td>

                {/* END */}
                <td className="p-4 text-center text-gray-300">

                  {session.end_time || "Running..."}

                </td>

                {/* ACTION */}
                <td className="p-4 text-center">

                  {session.status === "RUNNING" && (

                    <button
                      onClick={() =>
                        cancelTest(session.id)
                      }
                      className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded font-bold"
                    >
                      Stop
                    </button>

                  )}

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}