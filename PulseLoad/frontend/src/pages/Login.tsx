import { useState } from "react";

import axios from "axios";

import { useNavigate } from "react-router-dom";

export default function Login() {

  const navigate = useNavigate();

  const [username, setUsername] = useState("");

  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");

  // 🔥 LOGIN
  const login = async () => {

    try {

      const res = await axios.post(
        "http://127.0.0.1:8000/login",
        {
          username,
          password
        }
      );

      if (res.data.token) {

        localStorage.setItem(
          "token",
          res.data.token
        );

        setMessage("Login successful 🚀");

        navigate("/");

      } else {

        setMessage(
          res.data.message
        );
      }

    } catch {

      setMessage("Login failed");

    }
  };

  return (

    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">

      <div className="bg-black p-10 rounded-xl w-[400px]">

        <h1 className="text-4xl font-bold mb-8 text-center text-green-400">
          PulseLoad Login
        </h1>

        <div className="space-y-5">

          {/* USERNAME */}
          <input
            className="w-full p-4 rounded bg-gray-800"
            placeholder="Username"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value)
            }
          />

          {/* PASSWORD */}
          <input
            className="w-full p-4 rounded bg-gray-800"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

          {/* BUTTON */}
          <button
            onClick={login}
            className="w-full bg-green-500 hover:bg-green-600 p-4 rounded font-bold"
          >
            Login
          </button>

          {/* MESSAGE */}
          <p className="text-center text-yellow-400">
            {message}
          </p>

          {/* REGISTER */}
          <button
            onClick={() =>
              navigate("/register")
            }
            className="w-full bg-gray-700 hover:bg-gray-600 p-3 rounded"
          >
            Create Account
          </button>

        </div>

      </div>

    </div>
  );
}