import { useEffect, useState } from "react";
import axios from "axios";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";

export default function Analytics() {

  const [data, setData] = useState<any[]>([]);

  useEffect(() => {

    loadHistory();

  }, []);

  const loadHistory = async () => {

    try {

      const res = await axios.get(
        "http://127.0.0.1:8000/history"
      );

      const formatted = res.data
        .slice(0, 10)
        .reverse();

      setData(formatted);

    } catch (err) {

      console.log(err);
    }
  };

  return (

    <div className="text-white">

      <h1 className="text-5xl font-bold text-green-400 mb-8">
        Analytics Dashboard
      </h1>

      {/* SUCCESS CHART */}

      <div className="bg-black p-6 rounded-2xl mb-8">

        <h2 className="text-2xl font-bold mb-5">
          Success Requests Trend
        </h2>

        <ResponsiveContainer
          width="100%"
          height={300}
        >

          <LineChart data={data}>

            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="id" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="success"
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

      {/* FAILED */}

      <div className="bg-black p-6 rounded-2xl mb-8">

        <h2 className="text-2xl font-bold mb-5">
          Failed Requests Trend
        </h2>

        <ResponsiveContainer
          width="100%"
          height={300}
        >

          <LineChart data={data}>

            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="id" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="failed"
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

      {/* AVG RESPONSE */}

      <div className="bg-black p-6 rounded-2xl">

        <h2 className="text-2xl font-bold mb-5">
          Avg Response Trend
        </h2>

        <ResponsiveContainer
          width="100%"
          height={300}
        >

          <LineChart data={data}>

            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="id" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="avg_response"
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

    </div>
  );
}