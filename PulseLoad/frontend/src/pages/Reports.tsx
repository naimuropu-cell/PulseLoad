import { useEffect, useState } from "react";

import axios from "axios";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function Reports() {

  const [history, setHistory] = useState<any[]>([]);

  const [stats, setStats] = useState({
    totalTests: 0,
    totalSuccess: 0,
    totalFailed: 0,
    avgResponse: 0,
  });

  // 🔥 FETCH HISTORY
  const fetchHistory = async () => {

    try {

      const res = await axios.get(
        "http://127.0.0.1:8000/history"
      );

      setHistory(res.data);

      calculateStats(res.data);

    } catch (err) {

      console.log(err);

    }
  };

  useEffect(() => {

    fetchHistory();

  }, []);

  // 🔥 CALCULATE ANALYTICS
  const calculateStats = (data: any[]) => {

    let success = 0;
    let failed = 0;
    let response = 0;

    data.forEach((item) => {

      success += item.success;
      failed += item.failed;
      response += item.avg_response;

    });

    setStats({

      totalTests: data.length,

      totalSuccess: success,

      totalFailed: failed,

      avgResponse:
        data.length > 0
          ? (
              response / data.length
            ).toFixed(4)
          : 0,
    });
  };

  // 🔥 CSV EXPORT
  const downloadCSV = async () => {

    try {

      const response = await axios.get(
        "http://127.0.0.1:8000/export-csv",
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = url;

      link.setAttribute(
        "download",
        "PulseLoad_History.csv"
      );

      document.body.appendChild(link);

      link.click();

    } catch (err) {

      console.log(err);

    }
  };

  // 🔥 PIE DATA
  const pieData = [

    {
      name: "Success",
      value: stats.totalSuccess,
    },

    {
      name: "Failed",
      value: stats.totalFailed,
    },
  ];

  const COLORS = [
    "#22c55e",
    "#ef4444",
  ];

  return (

    <div className="text-white">

      <h1 className="text-5xl font-bold mb-10">
        Reports & Analytics
      </h1>

      {/* ANALYTICS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">

        <div className="bg-black p-6 rounded-xl">

          <h2 className="text-gray-400 mb-2">
            Total Tests
          </h2>

          <p className="text-5xl text-blue-400 font-bold">
            {stats.totalTests}
          </p>

        </div>

        <div className="bg-black p-6 rounded-xl">

          <h2 className="text-gray-400 mb-2">
            Success Requests
          </h2>

          <p className="text-5xl text-green-400 font-bold">
            {stats.totalSuccess}
          </p>

        </div>

        <div className="bg-black p-6 rounded-xl">

          <h2 className="text-gray-400 mb-2">
            Failed Requests
          </h2>

          <p className="text-5xl text-red-400 font-bold">
            {stats.totalFailed}
          </p>

        </div>

        <div className="bg-black p-6 rounded-xl">

          <h2 className="text-gray-400 mb-2">
            Avg Response
          </h2>

          <p className="text-4xl text-yellow-400 font-bold">
            {stats.avgResponse}s
          </p>

        </div>

      </div>

      {/* CHART */}
      <div className="bg-black p-6 rounded-xl mt-10">

        <h2 className="text-2xl mb-5">
          Success vs Failed
        </h2>

        <ResponsiveContainer
          width="100%"
          height={400}
        >

          <PieChart>

            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              outerRadius={140}
              fill="#8884d8"
              dataKey="value"
              label
            >

              {pieData.map((entry, index) => (

                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                />

              ))}

            </Pie>

            <Tooltip />

          </PieChart>

        </ResponsiveContainer>

      </div>

      {/* EXPORT */}
      <div className="mt-10">

        <button
          onClick={downloadCSV}
          className="bg-green-500 hover:bg-green-600 px-6 py-3 rounded font-bold"
        >
          Export CSV Report
        </button>

      </div>

      {/* RECENT REPORTS */}
      <div className="bg-black p-6 rounded-xl mt-10 overflow-auto">

        <h2 className="text-2xl mb-5">
          Recent Reports
        </h2>

        <table className="w-full">

          <thead>

            <tr className="border-b border-gray-700">

              <th className="p-4 text-left">
                URL
              </th>

              <th className="p-4">
                Users
              </th>

              <th className="p-4">
                Success
              </th>

              <th className="p-4">
                Failed
              </th>

              <th className="p-4">
                Avg
              </th>

            </tr>

          </thead>

          <tbody>

            {history.map((item) => (

              <tr
                key={item.id}
                className="border-b border-gray-800"
              >

                <td className="p-4">

                  <div className="max-w-sm break-all">
                    {item.url}
                  </div>

                </td>

                <td className="p-4 text-center">
                  {item.users}
                </td>

                <td className="p-4 text-center text-green-400">
                  {item.success}
                </td>

                <td className="p-4 text-center text-red-400">
                  {item.failed}
                </td>

                <td className="p-4 text-center text-blue-400">
                  {item.avg_response}s
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}