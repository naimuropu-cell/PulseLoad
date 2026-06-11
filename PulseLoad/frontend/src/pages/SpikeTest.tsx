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

export default function SpikeTest() {

  const [url, setUrl] = useState("");

  const [baseUsers, setBaseUsers] = useState(10);

  const [spikeUsers, setSpikeUsers] = useState(500);

  const [rounds, setRounds] = useState(3);

  const [delay, setDelay] = useState(3);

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
        ...prev.slice(-40),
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

  // 🔥 DELAY FUNCTION
  const wait = (seconds: number) => {

    return new Promise((resolve) =>
      setTimeout(resolve, seconds * 1000)
    );
  };

  // 🔥 START SPIKE TEST
  const startSpikeTest = async () => {

    try {

      setChartData([]);

      setStatus("Starting spike test...\n");

      for (
        let round = 1;
        round <= rounds;
        round++
      ) {

        // 🔥 NORMAL LOAD
        setStatus((prev) =>
          prev +
          `\n[ROUND ${round}] Base Load: ${baseUsers} users\n`
        );

        await axios.post(
          "http://127.0.0.1:8000/start-test",
          {
            urls: [url],
            users: baseUsers,
            method: "GET",
            headers: {},
            body: {},
          }
        );

        // 🔥 SPIKE LOAD
        setStatus((prev) =>
          prev +
          `[ROUND ${round}] SPIKE LOAD: ${spikeUsers} users 🚀\n`
        );

        const spikeRes = await axios.post(
          "http://127.0.0.1:8000/start-test",
          {
            urls: [url],
            users: spikeUsers,
            method: "GET",
            headers: {},
            body: {},
          }
        );

        const result = spikeRes.data.result;

        setStatus((prev) =>
          prev +
`
Success: ${result.success}
Failed: ${result.failed}
Avg Response: ${result.avg_response_time}s
Total Time: ${result.total_time}s

Cooldown: ${delay}s
==========================
`
        );

        // 🔥 COOLDOWN
        await wait(delay);
      }

      setStatus((prev) =>
        prev +
        "\nSpike Test Completed 🚀"
      );

    } catch (err) {

      setStatus("Spike test failed");

    }
  };

  return (

    <div className="text-white">

      <h1 className="text-5xl font-bold mb-10">
        Spike Testing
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

          {/* BASE USERS */}
          <input
            className="w-full p-4 rounded bg-gray-800 text-white"
            type="number"
            value={baseUsers}
            onChange={(e) =>
              setBaseUsers(
                Number(e.target.value)
              )
            }
            placeholder="Base Users"
          />

          {/* SPIKE USERS */}
          <input
            className="w-full p-4 rounded bg-gray-800 text-white"
            type="number"
            value={spikeUsers}
            onChange={(e) =>
              setSpikeUsers(
                Number(e.target.value)
              )
            }
            placeholder="Spike Users"
          />

          {/* ROUNDS */}
          <input
            className="w-full p-4 rounded bg-gray-800 text-white"
            type="number"
            value={rounds}
            onChange={(e) =>
              setRounds(
                Number(e.target.value)
              )
            }
            placeholder="Rounds"
          />

          {/* DELAY */}
          <input
            className="w-full p-4 rounded bg-gray-800 text-white"
            type="number"
            value={delay}
            onChange={(e) =>
              setDelay(
                Number(e.target.value)
              )
            }
            placeholder="Cooldown Delay"
          />

          {/* BUTTON */}
          <button
            onClick={startSpikeTest}
            className="bg-purple-500 hover:bg-purple-600 px-6 py-3 rounded font-bold"
          >
            Start Spike Test
          </button>

        </div>

      </div>

      {/* METRICS */}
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
          Spike Performance Graph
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
      <pre className="mt-10 bg-black p-5 rounded text-purple-400 overflow-auto">
        {status}
      </pre>

    </div>
  );
}