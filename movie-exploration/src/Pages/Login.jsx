import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Invalid email or password");
        return;
      }

      if (data.token && data.user) {
        localStorage.setItem("token", data.token);
        onLogin(data.token, data.user);
        navigate("/");
      } else {
        setError("Login failed — please try again");
      }
    } catch {
      // ← YE LIKHO SIRF "catch {" — NO VARIABLE = NO ESLINT WARNING
      setError("Network error. Check your internet connection.");
    }
  };

  return (
    <div className="login-container">
      <h1>Login</h1>
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit} className="login-form">
        <label>Email:</label>
       <input
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  autoComplete="email"  // ADD THIS
  required
/>

<input
  type="password"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  autoComplete="current-password"  // ADD THIS
  required
/>

        <button type="submit">Login</button>
      </form>

      <p className="signup-text">
        Don't have an account? <a href="/signup">Sign Up</a>
      </p>
    </div>
  );
}

export default Login;