import { useEffect, useState } from "react";

import axios from "axios";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function StressTest() {

  const [url, setUrl] = useState("");

  const [startUsers, setStartUsers] = useState(10);

  const [maxUsers, setMaxUsers] = useState(100);

  const [stepUsers, setStepUsers] = useState(10);

  const [status, setStatus] = useState("");

  const [chartData, setChartData] = useState<any[]>([]);

  const [liveData, setLiveData] = useState({
    success: 0,
    failed: 0,
    avg_response: 0,
    rps: 0,
    running: false,
  });

  // 🔥 WEBSOCKET
  useEffect(() => {

    const socket = new WebSocket(
      "ws://127.0.0.1:8000/ws"
    );

    socket.onmessage = (event) => {

      const data = JSON.parse(event.data);

      setLiveData(data);

      setChartData((prev) => [
        ...prev.slice(-30),
        {
          time: new Date().toLocaleTimeString(),
          response: data.avg_response,
          rps: data.rps,
        },
      ]);
    };

    return () => {
      socket.close();
    };

  }, []);

  // 🔥 START STRESS TEST
  const startStressTest = async () => {

    try {

      setStatus("Starting stress test...\n");

      setChartData([]);

      for (
        let currentUsers = startUsers;
        currentUsers <= maxUsers;
        currentUsers += stepUsers
      ) {

        setStatus((prev) =>
          prev +
          `\nRunning ${currentUsers} virtual users...\n`
        );

        const res = await axios.post(
          "http://127.0.0.1:8000/start-test",
          {
            urls: [url],
            users: currentUsers,
            method: "GET",
            headers: {},
            body: {},
          }
        );

        const result = res.data.result;

        setStatus((prev) =>
          prev +
`
Users: ${currentUsers}

Success: ${result.success}
Failed: ${result.failed}
Avg Response: ${result.avg_response_time}s
Total Time: ${result.total_time}s

========================
`
        );
      }

      setStatus((prev) =>
        prev +
        "\nStress Test Completed 🚀"
      );

    } catch (err) {

      setStatus(
        "Stress test failed"
      );

    }
  };

  return (

    <div className="text-white">

      <h1 className="text-5xl font-bold mb-10">
        Stress Testing
      </h1>

      {/* INPUTS */}
      <div className="bg-black p-6 rounded-xl">

        <div className="space-y-4">

          {/* URL */}
          <input
            className="w-full p-4 rounded bg-gray-800 text-white"
            placeholder="https://example.com/"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />

          {/* START USERS */}
          <input
            className="w-full p-4 rounded bg-gray-800 text-white"
            type="number"
            placeholder="Start Users"
            value={startUsers}
            onChange={(e) =>
              setStartUsers(
                Number(e.target.value)
              )
            }
          />

          {/* MAX USERS */}
          <input
            className="w-full p-4 rounded bg-gray-800 text-white"
            type="number"
            placeholder="Max Users"
            value={maxUsers}
            onChange={(e) =>
              setMaxUsers(
                Number(e.target.value)
              )
            }
          />

          {/* STEP USERS */}
          <input
            className="w-full p-4 rounded bg-gray-800 text-white"
            type="number"
            placeholder="Step Users"
            value={stepUsers}
            onChange={(e) =>
              setStepUsers(
                Number(e.target.value)
              )
            }
          />

          {/* BUTTON */}
          <button
            onClick={startStressTest}
            className="bg-red-500 hover:bg-red-600 px-6 py-3 rounded font-bold"
          >
            Start Stress Test
          </button>

        </div>

      </div>

      {/* LIVE METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mt-10">

        <div className="bg-black p-6 rounded-xl">

          <h2 className="text-gray-400 mb-2">
            Success
          </h2>

          <p className="text-green-400 text-5xl font-bold">
            {liveData.success}
          </p>

        </div>

        <div className="bg-black p-6 rounded-xl">

          <h2 className="text-gray-400 mb-2">
            Failed
          </h2>

          <p className="text-red-400 text-5xl font-bold">
            {liveData.failed}
          </p>

        </div>

        <div className="bg-black p-6 rounded-xl">

          <h2 className="text-gray-400 mb-2">
            Avg Response
          </h2>

          <p className="text-blue-400 text-4xl font-bold">
            {liveData.avg_response}s
          </p>

        </div>

        <div className="bg-black p-6 rounded-xl">

          <h2 className="text-gray-400 mb-2">
            Requests/sec
          </h2>

          <p className="text-yellow-400 text-4xl font-bold">
            {liveData.rps}
          </p>

        </div>

      </div>

      {/* GRAPH */}
      <div className="bg-black p-6 rounded-xl mt-10">

        <h2 className="text-2xl mb-5">
          Stress Performance Graph
        </h2>

        <ResponsiveContainer
          width="100%"
          height={350}
        >

          <LineChart data={chartData}>

            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="time" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="response"
              stroke="#3b82f6"
              strokeWidth={3}
            />

            <Line
              type="monotone"
              dataKey="rps"
              stroke="#facc15"
              strokeWidth={3}
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

      {/* STATUS */}
      <pre className="mt-10 bg-black p-5 rounded text-red-400 overflow-auto">
        {status}
      </pre>

    </div>
  );
}