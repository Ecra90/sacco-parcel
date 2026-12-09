import React, { useState } from "react";
import { Lock, User, LogIn, ShieldCheck, Sparkles } from "lucide-react";

const API = "http://localhost:5000/api";

function Login({ onLogin }) {
  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API}/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Login failed.");
      }

      onLogin(result.user);

    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="neon-login-page">

      <div className="neon-background-orb orb-one"></div>
      <div className="neon-background-orb orb-two"></div>

      <div className="neon-login-wrapper">

        <div className="neon-ring"></div>

        <div className="neon-login-card">

          <div className="neon-brand">
            <div className="neon-logo">
              <ShieldCheck size={32} />
            </div>

            <Sparkles className="neon-sparkle" size={20} />
          </div>

          <h1>SACCO <span>PARCEL</span></h1>

          <p className="neon-subtitle">
            Management & Tracking System
          </p>

          <div className="neon-divider"></div>

          <h2>Welcome Back</h2>

          <p className="neon-description">
            Sign in to continue to your dashboard.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="neon-field">
              <label>USERNAME</label>

              <div className="neon-input">
                <User size={19} />

                <input
                  type="text"
                  name="username"
                  placeholder="Enter your username"
                  value={form.username}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="neon-field">
              <label>PASSWORD</label>

              <div className="neon-input">
                <Lock size={19} />

                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="neon-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="neon-signin-button"
              disabled={loading}
            >
              <LogIn size={19} />
              {loading ? "AUTHENTICATING..." : "SIGN IN"}
            </button>

          </form>

          <div className="neon-security">
            <Lock size={13} />
            Secure Administrator Access
          </div>

          <div className="neon-footer">
            © SACCO Parcel Management System
          </div>

        </div>
      </div>
    </div>
  );
}

export default Login;