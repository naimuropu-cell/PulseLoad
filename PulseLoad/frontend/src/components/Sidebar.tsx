import { Link, useNavigate } from "react-router-dom";

export default function Sidebar() {

    const navigate = useNavigate();

    // 🔥 LOGOUT
    const logout = () => {

        localStorage.removeItem(
            "token"
        );

        navigate("/login");
    };

    return (

        <div className="w-64 bg-black text-white min-h-screen p-5">

            <h1 className="text-4xl font-extrabold mb-10 text-green-400">
                PulseLoad
            </h1>

            <p className="text-gray-500 text-sm mb-8">
                Performance Testing Platform
            </p>
            <div className="space-y-4">

                <Link
                    to="/"
                    className="block p-3 rounded bg-gray-800 hover:bg-gray-700"
                >
                    Dashboard
                </Link>

                <Link
                    to="/load-test"
                    className="block p-3 rounded bg-gray-800 hover:bg-gray-700"
                >
                    Load Testing
                </Link>

                <Link
                    to="/api-test"
                    className="block p-3 rounded bg-gray-800 hover:bg-gray-700"
                >
                    API Testing
                </Link>

                <Link
                    to="/stress-test"
                    className="block p-3 rounded bg-gray-800 hover:bg-gray-700"
                >
                    Stress Testing
                </Link>

                <Link
                    to="/spike-test"
                    className="block p-3 rounded bg-gray-800 hover:bg-gray-700"
                >
                    Spike Testing
                </Link>

                <Link
                    to="/sessions"
                    className="block p-3 rounded bg-gray-800 hover:bg-gray-700"
                >
                    Sessions
                </Link>

                <Link
                    to="/reports"
                    className="block p-3 rounded bg-gray-800 hover:bg-gray-700"
                >
                    Reports
                </Link>

                <Link
                    to="/history"
                    className="block p-3 rounded bg-gray-800 hover:bg-gray-700"
                >
                    History
                </Link>
                <Link
                    to="/comparison"
                    className="block p-3 rounded bg-gray-800 hover:bg-gray-700"
                >
                    Test Comparison
                </Link>
                <Link
                    to="/analytics"
                    className="block p-3 rounded bg-gray-800 hover:bg-gray-700"
                >
                    Analytics
                </Link>


                {/* LOGOUT */}
                <button
                    onClick={logout}
                    className="w-full mt-10 bg-red-500 hover:bg-red-600 p-3 rounded font-bold"
                >
                    Logout
                </button>

            </div>

        </div>
    );
}