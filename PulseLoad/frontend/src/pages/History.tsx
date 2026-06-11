import { useEffect, useState } from "react";

import axios from "axios";

export default function History() {

  const [history, setHistory] = useState<any[]>([]);

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState("ALL");

  // 🔥 FETCH HISTORY
  const fetchHistory = async () => {

    try {

      const res = await axios.get(
        "http://127.0.0.1:8000/history"
      );

      setHistory(res.data);

    } catch (err) {

      console.log(err);

    }
  };

  useEffect(() => {

    fetchHistory();

  }, []);

  // 🔥 FILTER LOGIC
  const filteredHistory = history.filter((item) => {

    const matchesSearch =
      item.url.toLowerCase().includes(
        search.toLowerCase()
      );

    if (filter === "SUCCESS") {

      return matchesSearch &&
        item.failed === 0;

    }

    if (filter === "FAILED") {

      return matchesSearch &&
        item.failed > 0;

    }

    return matchesSearch;

  });

  return (

    <div className="text-white">

      <h1 className="text-5xl font-bold mb-10">
        Test History
      </h1>

      {/* SEARCH + FILTER */}
      <div className="bg-black p-6 rounded-xl mb-8">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* SEARCH */}
          <input
            className="p-4 rounded bg-gray-800 text-white"
            placeholder="Search by URL..."
            value={search}
            onChange={(e) => setSearch(
              e.target.value
            )}
          />

          {/* FILTER */}
          <select
            className="p-4 rounded bg-gray-800 text-white"
            value={filter}
            onChange={(e) => setFilter(
              e.target.value
            )}
          >

            <option value="ALL">
              All Tests
            </option>

            <option value="SUCCESS">
              Success Only
            </option>

            <option value="FAILED">
              Failed Only
            </option>

          </select>

        </div>

      </div>

      {/* HISTORY TABLE */}
      <div className="bg-black p-6 rounded-xl overflow-auto">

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
                Avg Response
              </th>

              <th className="p-4">
                Total Time
              </th>

              <th className="p-4">
                Status
              </th>

            </tr>

          </thead>

          <tbody>

            {filteredHistory.map((item) => (

              <tr
                key={item.id}
                className="border-b border-gray-800 hover:bg-gray-900"
              >

                {/* URL */}
                <td className="p-4">

                  <div className="max-w-sm break-all">

                    {item.url}

                  </div>

                </td>

                {/* USERS */}
                <td className="p-4 text-center">
                  {item.users}
                </td>

                {/* SUCCESS */}
                <td className="p-4 text-center text-green-400 font-bold">
                  {item.success}
                </td>

                {/* FAILED */}
                <td className="p-4 text-center text-red-400 font-bold">
                  {item.failed}
                </td>

                {/* AVG */}
                <td className="p-4 text-center text-blue-400">
                  {item.avg_response}s
                </td>

                {/* TIME */}
                <td className="p-4 text-center text-yellow-400">
                  {item.total_time}s
                </td>

                {/* STATUS */}
                <td className="p-4 text-center">

                  {item.failed === 0 ? (

                    <span className="bg-green-500 text-black px-3 py-1 rounded font-bold">
                      SUCCESS
                    </span>

                  ) : (

                    <span className="bg-red-500 text-black px-3 py-1 rounded font-bold">
                      FAILED
                    </span>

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