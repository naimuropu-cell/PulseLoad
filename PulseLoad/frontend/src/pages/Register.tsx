import { useState } from "react";

import axios from "axios";

import { useNavigate } from "react-router-dom";

export default function Register() {

  const navigate = useNavigate();

  const [username, setUsername] = useState("");

  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");

  // 🔥 REGISTER
  const register = async () => {

    try {

      const res = await axios.post(
        "http://127.0.0.1:8000/register",
        {
          username,
          password
        }
      );

      setMessage(res.data.message);

    } catch {

      setMessage("Registration failed");

    }
  };

  return (

    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">

      <div className="bg-black p-10 rounded-xl w-[400px]">

        <h1 className="text-4xl font-bold mb-8 text-center text-blue-400">
          Create Account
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
            onClick={register}
            className="w-full bg-blue-500 hover:bg-blue-600 p-4 rounded font-bold"
          >
            Register
          </button>

          {/* MESSAGE */}
          <p className="text-center text-yellow-400">
            {message}
          </p>

          {/* LOGIN */}
          <button
            onClick={() =>
              navigate("/login")
            }
            className="w-full bg-gray-700 hover:bg-gray-600 p-3 rounded"
          >
            Back to Login
          </button>

        </div>

      </div>

    </div>
  );
}