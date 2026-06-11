import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Sidebar from "./components/Sidebar";

import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import LoadTest from "./pages/LoadTest";
import ApiTest from "./pages/ApiTest";
import StressTest from "./pages/StressTest";
import SpikeTest from "./pages/SpikeTest";
import Sessions from "./pages/Sessions";
import Reports from "./pages/Reports";
import History from "./pages/History";
import Analytics from "./pages/Analytics";

import Login from "./pages/Login";
import Register from "./pages/Register";

export default function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* LOGIN */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* REGISTER */}
        <Route
          path="/register"
          element={<Register />}
        />

        {/* PROTECTED */}
        <Route
          path="/*"
          element={

            <ProtectedRoute>

              <div className="flex bg-gray-900 min-h-screen">

                {/* SIDEBAR */}
                <Sidebar />

                {/* MAIN */}
                <div className="flex-1 p-8 overflow-auto">

                  <Routes>

                    <Route
                      path="/"
                      element={<Dashboard />}
                    />

                    <Route
                      path="/load-test"
                      element={<LoadTest />}
                    />

                    <Route
                      path="/api-test"
                      element={<ApiTest />}
                    />

                    <Route
                      path="/stress-test"
                      element={<StressTest />}
                    />

                    <Route
                      path="/spike-test"
                      element={<SpikeTest />}
                    />

                    <Route
                      path="/sessions"
                      element={<Sessions />}
                    />

                    <Route
                      path="/reports"
                      element={<Reports />}
                    />

                    <Route
                      path="/history"
                      element={<History />}
                    />
                    <Route
                      path="/analytics"
                      element={<Analytics />}
                    />

                  </Routes>

                </div>

              </div>

            </ProtectedRoute>
          }
        />

      </Routes>

    </BrowserRouter>
  );
}