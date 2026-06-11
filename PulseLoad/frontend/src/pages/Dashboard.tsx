import { useEffect, useState } from "react";
import axios from "axios";

export default function Dashboard() {

  const [metrics, setMetrics] = useState({
    success: 0,
    failed: 0,
    avg_response: 0,
    peak_response: 0,
    total_requests: 0,
    rps: 0,
    running: false
  });

  const [history, setHistory] = useState<any[]>([]);
  const [lastTest, setLastTest] = useState<any>(null);

  useEffect(() => {

    loadHistory();

    const socket = new WebSocket(
      "ws://127.0.0.1:8000/ws"
    );

    socket.onmessage = (event) => {

      const data = JSON.parse(
        event.data
      );

      setMetrics(data);
    };

    return () => socket.close();

  }, []);

  const loadHistory = async () => {

    try {

      const res = await axios.get(
        "http://127.0.0.1:8000/history"
      );

      setHistory(res.data);

      if (res.data.length > 0) {
        setLastTest(res.data[0]);
      }

    } catch (err) {

      console.log(err);
    }
  };

  return (

    <div className="text-white">

      {/* HEADER */}

      <div className="mb-10">

        <h1 className="text-5xl font-bold text-green-400">
          PulseLoad Dashboard
        </h1>

        <p className="text-gray-400 mt-3">
          Real-time analytics and performance monitoring
        </p>

      </div>

      {/* LIVE METRICS */}

      <div className="grid grid-cols-3 gap-6">

        <div className="bg-black p-8 rounded-2xl">
          <h2 className="text-gray-400 mb-2">
            Successful Requests
          </h2>

          <p className="text-5xl font-bold text-green-400">
            {metrics.success}
          </p>
        </div>

        <div className="bg-black p-8 rounded-2xl">
          <h2 className="text-gray-400 mb-2">
            Failed Requests
          </h2>

          <p className="text-5xl font-bold text-red-400">
            {metrics.failed}
          </p>
        </div>

        <div className="bg-black p-8 rounded-2xl">
          <h2 className="text-gray-400 mb-2">
            Total Requests
          </h2>

          <p className="text-5xl font-bold text-blue-400">
            {metrics.total_requests}
          </p>
        </div>

        <div className="bg-black p-8 rounded-2xl">
          <h2 className="text-gray-400 mb-2">
            Avg Response
          </h2>

          <p className="text-5xl font-bold text-yellow-400">
            {metrics.avg_response}s
          </p>
        </div>

        <div className="bg-black p-8 rounded-2xl">
          <h2 className="text-gray-400 mb-2">
            Peak Response
          </h2>

          <p className="text-5xl font-bold text-pink-400">
            {metrics.peak_response}s
          </p>
        </div>

        <div className="bg-black p-8 rounded-2xl">
          <h2 className="text-gray-400 mb-2">
            Requests / Second
          </h2>

          <p className="text-5xl font-bold text-cyan-400">
            {metrics.rps}
          </p>
        </div>

      </div>

      {/* STATUS */}

      <div className="mt-8 bg-black p-8 rounded-2xl">

        <h2 className="text-3xl font-bold mb-4">
          System Status
        </h2>

        {metrics.running ? (

          <div className="text-green-400 text-2xl font-bold">
            🔥 Load Test Running
          </div>

        ) : (

          <div className="text-gray-400 text-2xl font-bold">
            Idle
          </div>

        )}

      </div>

      {/* LAST TEST */}

      {lastTest && (

        <div className="mt-8 bg-black p-8 rounded-2xl">

          <h2 className="text-3xl font-bold text-green-400 mb-5">
            Last Completed Test
          </h2>

          <div className="grid grid-cols-2 gap-4">

            <div>
              URL:
              <div className="text-cyan-400">
                {lastTest.url}
              </div>
            </div>

            <div>
              Users:
              <div>
                {lastTest.users}
              </div>
            </div>

            <div>
              Success:
              <div className="text-green-400">
                {lastTest.success}
              </div>
            </div>

            <div>
              Failed:
              <div className="text-red-400">
                {lastTest.failed}
              </div>
            </div>

            <div>
              Avg Response:
              <div className="text-yellow-400">
                {lastTest.avg_response}s
              </div>
            </div>

            <div>
              Total Time:
              <div className="text-blue-400">
                {lastTest.total_time}s
              </div>
            </div>

          </div>

        </div>

      )}

      {/* RECENT TESTS */}

      <div className="mt-8 bg-black p-8 rounded-2xl">

        <h2 className="text-3xl font-bold text-cyan-400 mb-5">
          Recent Tests
        </h2>

        <table className="w-full">

          <thead>

            <tr className="text-left border-b border-gray-700">

              <th>ID</th>
              <th>Users</th>
              <th>Success</th>
              <th>Failed</th>
              <th>Avg</th>

            </tr>

          </thead>

          <tbody>

            {history.slice(0, 5).map((test) => (

              <tr
                key={test.id}
                className="border-b border-gray-800"
              >

                <td>{test.id}</td>
                <td>{test.users}</td>

                <td className="text-green-400">
                  {test.success}
                </td>

                <td className="text-red-400">
                  {test.failed}
                </td>

                <td className="text-yellow-400">
                  {test.avg_response}s
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}