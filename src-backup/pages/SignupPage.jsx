import React, { useState } from "react";
import "../styles/SignupPage.css";

export default function SignupPage({ onNavigate }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (typeof onNavigate === "function") {
      onNavigate("/dashboard");
    } else {
      window.location.assign("/dashboard");
    }
  };

  return (
    <div className="sb-auth-page">
      <div className="sb-auth-card">
        <div className="sb-auth-badge">Smartbin</div>

        <h1 className="sb-auth-title">Create Your Account</h1>
        <p className="sb-auth-subtitle">Sign up to continue to your dashboard.</p>

        <form onSubmit={handleSubmit} className="sb-auth-form">
          <div className="sb-auth-field">
            <label htmlFor="fullName" className="sb-auth-label">
              Full Name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your name"
              className="sb-auth-input"
            />
          </div>

          <div className="sb-auth-field">
            <label htmlFor="email" className="sb-auth-label">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="sb-auth-input"
            />
          </div>

          <div className="sb-auth-field">
            <label htmlFor="password" className="sb-auth-label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="sb-auth-input"
            />
          </div>

          <button type="submit" className="sb-auth-submit">
            Sign Up &amp; Go to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}

