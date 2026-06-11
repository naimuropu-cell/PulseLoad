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

export default function ApiTest() {

  const [urls, setUrls] = useState("");

  const [users, setUsers] = useState(10);

  const [method, setMethod] = useState("GET");

  const [headersText, setHeadersText] = useState("");

  const [bodyText, setBodyText] = useState("");

  const [status, setStatus] = useState("");

  const [lastResult, setLastResult] = useState<any>(null);

  const [liveData, setLiveData] = useState({
    success: 0,
    failed: 0,
    avg_response: 0,
    rps: 0,
    running: false,
  });

  const [chartData, setChartData] = useState<any[]>([]);

  // 🔥 WEBSOCKET
  useEffect(() => {

    const socket = new WebSocket(
      "ws://127.0.0.1:8000/ws"
    );

    socket.onmessage = (event) => {

      const data = JSON.parse(event.data);

      setLiveData(data);

      setChartData((prev) => [
        ...prev.slice(-20),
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

  // 🔥 START API TEST
  const startApiTest = async () => {

    try {

      setStatus("Running API test...");

      setChartData([]);

      const urlList = urls
        .split("\n")
        .map((u) => u.trim())
        .filter((u) => u !== "");

      // 🔥 HEADERS
      let parsedHeaders = {};

      if (headersText.trim()) {

        parsedHeaders = JSON.parse(
          headersText
        );
      }

      // 🔥 BODY
      let parsedBody = {};

      if (bodyText.trim()) {

        parsedBody = JSON.parse(
          bodyText
        );
      }

      const res = await axios.post(
        "http://127.0.0.1:8000/start-test",
        {
          urls: urlList,
          users,
          method,
          headers: parsedHeaders,
          body: parsedBody,
        }
      );

      const result = res.data.result;

      setLastResult({
        url: urlList.join(", "),
        users,
        success: result.success,
        failed: result.failed,
        avg_response: result.avg_response_time,
        total_time: result.total_time,
      });

      setStatus(
`API Test Completed 🚀

Method: ${method}

Success: ${result.success}
Failed: ${result.failed}

Avg Response: ${result.avg_response_time}s
Total Time: ${result.total_time}s`
      );

    } catch (err) {

      setStatus(
        "Invalid JSON or API request failed"
      );

    }
  };

  // 🔥 PDF EXPORT
  const downloadReport = async () => {

    if (!lastResult) {

      alert("Run a test first");

      return;
    }

    try {

      const response = await axios.post(
        "http://127.0.0.1:8000/generate-report",
        lastResult,
        {
          responseType: "blob",
        }
      );

      const urlBlob = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = urlBlob;

      link.setAttribute(
        "download",
        "PulseLoad_API_Report.pdf"
      );

      document.body.appendChild(link);

      link.click();

    } catch (err) {

      console.log(err);

    }
  };

  return (

    <div className="text-white">

      <h1 className="text-5xl font-bold mb-10">
        API Testing
      </h1>

      {/* INPUT SECTION */}
      <div className="bg-black p-6 rounded-xl">

        <div className="space-y-4">

          {/* URLS */}
          <textarea
            className="w-full p-4 rounded bg-gray-800 text-white h-32"
            placeholder={`https://example.com/api/login`}
            value={urls}
            onChange={(e) => setUrls(e.target.value)}
          />

          {/* METHOD */}
          <select
            className="w-full p-4 rounded bg-gray-800 text-white"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
          >

            <option>GET</option>
            <option>POST</option>
            <option>PUT</option>
            <option>DELETE</option>

          </select>

          {/* USERS */}
          <input
            className="w-full p-4 rounded bg-gray-800 text-white"
            type="number"
            value={users}
            onChange={(e) => setUsers(Number(e.target.value))}
          />

          {/* HEADERS */}
          <textarea
            className="w-full p-4 rounded bg-gray-800 text-white h-28"
            placeholder={`Headers JSON\n{\n  "Authorization": "Bearer token"\n}`}
            value={headersText}
            onChange={(e) => setHeadersText(e.target.value)}
          />

          {/* BODY */}
          <textarea
            className="w-full p-4 rounded bg-gray-800 text-white h-32"
            placeholder={`Body JSON\n{\n  "email": "test@gmail.com"\n}`}
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
          />

          {/* BUTTONS */}
          <div className="flex gap-4">

            <button
              onClick={startApiTest}
              className="bg-green-500 hover:bg-green-600 px-6 py-3 rounded font-bold"
            >
              Start API Test
            </button>

            <button
              onClick={downloadReport}
              className="bg-blue-500 hover:bg-blue-600 px-6 py-3 rounded font-bold"
            >
              Download Report
            </button>

          </div>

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
          API Performance Graph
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
      <pre className="mt-10 bg-black p-5 rounded text-green-400 overflow-auto">
        {status}
      </pre>

    </div>
  );
}