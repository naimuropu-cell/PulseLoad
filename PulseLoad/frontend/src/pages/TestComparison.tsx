import { useEffect, useState } from "react";
import axios from "axios";

export default function TestComparison() {

  const [history, setHistory] = useState<any[]>([]);
  const [test1, setTest1] = useState<any>(null);
  const [test2, setTest2] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {

    try {

      const res = await axios.get(
        "http://127.0.0.1:8000/history"
      );

      setHistory(res.data || []);

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);
    }
  };

  if (loading) {

    return (
      <div className="text-white text-2xl">
        Loading...
      </div>
    );
  }

  return (

    <div className="text-white">

      <h1 className="text-4xl font-bold mb-8 text-green-400">
        Test Comparison
      </h1>

      {history.length === 0 && (

        <div className="bg-black p-6 rounded-xl">
          No test history found.
        </div>

      )}

      {history.length > 0 && (

        <>
          <div className="grid grid-cols-2 gap-6">

            <select
              className="bg-black p-3 rounded border border-gray-700"
              onChange={(e) =>
                setTest1(
                  history.find(
                    (x) =>
                      x.id === Number(
                        e.target.value
                      )
                  )
                )
              }
            >

              <option value="">
                Select Test A
              </option>

              {history.map((t) => (

                <option
                  key={t.id}
                  value={t.id}
                >
                  Test #{t.id}
                </option>

              ))}

            </select>

            <select
              className="bg-black p-3 rounded border border-gray-700"
              onChange={(e) =>
                setTest2(
                  history.find(
                    (x) =>
                      x.id === Number(
                        e.target.value
                      )
                  )
                )
              }
            >

              <option value="">
                Select Test B
              </option>

              {history.map((t) => (

                <option
                  key={t.id}
                  value={t.id}
                >
                  Test #{t.id}
                </option>

              ))}

            </select>

          </div>

          {test1 && test2 && (

            <div className="mt-8 bg-black p-8 rounded-2xl border border-gray-800">

              <table className="w-full">

                <thead>

                  <tr className="border-b border-gray-700">

                    <th className="text-left p-2">
                      Metric
                    </th>

                    <th className="text-left p-2">
                      Test A
                    </th>

                    <th className="text-left p-2">
                      Test B
                    </th>

                  </tr>

                </thead>

                <tbody>

                  <tr>
                    <td className="p-2">Users</td>
                    <td>{test1.users}</td>
                    <td>{test2.users}</td>
                  </tr>

                  <tr>
                    <td className="p-2">Success</td>
                    <td>{test1.success}</td>
                    <td>{test2.success}</td>
                  </tr>

                  <tr>
                    <td className="p-2">Failed</td>
                    <td>{test1.failed}</td>
                    <td>{test2.failed}</td>
                  </tr>

                  <tr>
                    <td className="p-2">Avg Response</td>
                    <td>{test1.avg_response}</td>
                    <td>{test2.avg_response}</td>
                  </tr>

                  <tr>
                    <td className="p-2">Total Time</td>
                    <td>{test1.total_time}</td>
                    <td>{test2.total_time}</td>
                  </tr>

                </tbody>

              </table>

            </div>

          )}

        </>

      )}

    </div>
  );
}