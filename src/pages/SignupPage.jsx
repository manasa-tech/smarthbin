import React, { useState } from "react";

export default function SignupPage({ onNavigate }) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate("/dashboard");
    } else {
      alert("Account created! Redirecting to dashboard...");
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[#070d16] px-4 py-12 font-sans text-white antialiased"
      style={{
        backgroundImage: `
          radial-gradient(circle at 20% 25%, rgba(16, 185, 129, 0.08) 0%, transparent 45%),
          radial-gradient(circle at 80% 75%, rgba(16, 185, 129, 0.05) 0%, transparent 40%)
        `,
      }}
    >
      <div className="w-full max-w-[460px] rounded-2xl border border-white/[0.08] bg-[#111824] p-8 shadow-2xl sm:p-10">
        <div className="mb-6 inline-flex items-center rounded-full bg-[#0d2f2b] px-4 py-1.5 text-sm font-semibold text-[#10d188]">
          Smartbin
        </div>

        <h1 className="text-[28px] font-extrabold tracking-tight text-white">
          Create Your Account
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Sign up to continue to your dashboard.
        </p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="full-name" className="mb-2 block text-sm font-medium text-white">
              Full Name
            </label>
            <input
              id="full-name"
              name="fullName"
              type="text"
              required
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your name"
              className="w-full rounded-lg border border-white/[0.14] bg-[#161f2e] px-4 py-3 text-sm text-white placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-[3px] focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-white">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-white/[0.14] bg-[#161f2e] px-4 py-3 text-sm text-white placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-[3px] focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-white">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              className="w-full rounded-lg border border-white/[0.14] bg-[#161f2e] px-4 py-3 text-sm text-white placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-[3px] focus:ring-emerald-500/20"
            />
          </div>

          <button
            type="submit"
            className="mt-2 w-full rounded-lg bg-[#10d188] px-4 py-3.5 text-sm font-bold text-[#031f14] transition duration-200 hover:bg-[#14e093] focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-[#111824]"
          >
            Sign Up &amp; Go to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
