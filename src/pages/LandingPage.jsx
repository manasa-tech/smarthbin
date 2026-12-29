import React from "react";

export default function LandingPage() {
  return (
    <div
      className="min-h-screen bg-[#050c12] font-sans text-white antialiased selection:bg-emerald-500/30 selection:text-emerald-200"
      style={{
        backgroundImage: `
          radial-gradient(circle at 18% 20%, rgba(16, 185, 129, 0.14) 0%, transparent 40%),
          radial-gradient(circle at 82% 15%, rgba(16, 185, 129, 0.08) 0%, transparent 35%),
          radial-gradient(circle at 50% 82%, rgba(16, 185, 129, 0.08) 0%, transparent 45%)
        `,
      }}
    >
      {/* Inline custom styles */}
      <style>{`
        .emerald-glow {
          box-shadow: 0 0 24px rgba(16, 185, 129, 0.45);
        }
        .emerald-glow:hover {
          box-shadow: 0 0 32px rgba(16, 185, 129, 0.65);
        }
        .logo-glow {
          box-shadow: 0 0 18px rgba(16, 185, 129, 0.7);
        }
        .map-grid {
          background-color: #071019;
          background-image:
            linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
          background-size: 28px 28px;
        }
        .card-surface {
          background-color: #0a141f;
          border: 1px solid rgba(255, 255, 255, 0.07);
        }
        .card-surface:hover {
          border-color: rgba(16, 185, 129, 0.35);
        }
        .cta-gradient {
          background: linear-gradient(135deg, #071b18 0%, #09131d 55%, #071916 100%);
          border: 1px solid rgba(16, 185, 129, 0.2);
        }
      `}</style>

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#050c12]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
          {/* Brand */}
          <a href="#" className="flex items-center gap-3">
            <span className="logo-glow h-6 w-6 rounded-full bg-gradient-to-br from-emerald-300 to-emerald-600" />
            <span className="text-lg font-bold tracking-tight text-white">
              Smartbin AI
            </span>
          </a>

          {/* Center Links */}
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#analytics" className="transition hover:text-white">
              Analytics
            </a>
            <a href="#simulator" className="transition hover:text-white">
              Simulator
            </a>
            <a href="#features" className="transition hover:text-white">
              Reports
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <a
              href="/signup"
              className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
            >
              Log In
            </a>
            <a
              href="/signup"
              className="emerald-glow rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-400"
            >
              Get Started
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="simulator"
        className="mx-auto max-w-7xl px-6 pb-16 pt-12 lg:px-8 lg:pt-16"
      >
        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* Left Hero Content */}
          <div className="lg:col-span-6 lg:pt-12">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              AI-Powered Urban Waste Intelligence
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[54px]">
              Predictive Smart
              <br />
              <span className="text-emerald-400">Waste Management</span>
              <br />
              for Modern Cities
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
              Monitor live bin fill levels, classify waste with computer vision,
              prevent overflows, and optimize municipal collection routes in
              real time.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="/signup"
                className="emerald-glow inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-400"
              >
                Get Started Free <span aria-hidden="true">→</span>
              </a>
              <a
                href="#features"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-[#0a141f] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/25 hover:bg-[#101e2c]"
              >
                Watch Demo
              </a>
            </div>
          </div>

          {/* Right Live City Simulation Card */}
          <div className="card-surface rounded-2xl p-5 shadow-2xl lg:col-span-6">
            {/* Card Header */}
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                Live City Simulation Map
              </div>
              <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                Live
              </span>
            </div>

            {/* Simulation Map Area */}
            <div className="map-grid relative h-60 w-full overflow-hidden rounded-xl border border-white/5">
              {/* Route Path SVG */}
              <svg
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 500 240"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M90 68 H320 Q348 68 348 96 V112"
                  stroke="#10b981"
                  strokeWidth="3"
                  strokeLinecap="round"
                  filter="url(#glow)"
                />
                <path
                  d="M348 112 V175"
                  stroke="#34d399"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                <defs>
                  <filter
                    id="glow"
                    x="0"
                    y="0"
                    width="500"
                    height="240"
                    filterUnits="userSpaceOnUse"
                  >
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
              </svg>

              {/* Map Nodes */}
              <div className="absolute left-[18%] top-[44%] flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-[#0d1722] px-3 py-1 text-xs font-semibold text-rose-400 shadow-lg">
                <span>🗑️</span> 94%
              </div>

              <div className="absolute left-[58%] top-[20%] flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-[#0d1722] px-3 py-1 text-xs font-semibold text-amber-400 shadow-lg">
                <span>🗑️</span> 68%
              </div>

              <div className="absolute left-[42%] top-[53%] flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-[#0d1b2a] px-3 py-1 text-xs font-semibold text-sky-400 shadow-lg">
                <span>🚚</span> Route #4
              </div>

              <div className="absolute left-[50%] top-[68%] flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-[#0d1722] px-3 py-1 text-xs font-semibold text-emerald-400 shadow-lg">
                <span>🗑️</span> 24%
              </div>

              <div className="absolute left-[75%] top-[78%] flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-[#0d1722] px-3 py-1 text-xs font-semibold text-emerald-400 shadow-lg">
                <span>🗑️</span> 18%
              </div>
            </div>

            {/* AI Waste Classification Panel */}
            <div className="mt-4 rounded-xl border border-white/5 bg-[#071019] p-4">
              <h3 className="mb-3 text-xs font-bold text-white">
                AI Waste Classification
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Plastic</span>
                  <span className="font-semibold text-emerald-400">94%</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Organic</span>
                  <span className="font-semibold text-emerald-400">91%</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Paper</span>
                  <span className="font-semibold text-emerald-400">95%</span>
                </div>
              </div>
            </div>

            {/* Bin Fill Predictor Panel */}
            <div className="mt-3 rounded-xl border border-white/5 bg-[#071019] p-4">
              <h3 className="mb-2 text-xs font-bold text-white">
                Bin Fill Predictor
              </h3>
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="text-slate-400">Overflow Risk</span>
                <span className="font-bold uppercase text-emerald-400">LOW</span>
              </div>
              <div className="grid grid-cols-5 items-end gap-2">
                <div className="h-2 rounded bg-emerald-500/30" />
                <div className="h-3 rounded bg-emerald-500/35" />
                <div className="h-3.5 rounded bg-emerald-500/40" />
                <div className="h-3 rounded bg-emerald-500/35" />
                <div className="h-5 rounded bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.5)]" />
              </div>
            </div>

            {/* Fleet Route Optimization Panel */}
            <div className="mt-3 rounded-xl border border-white/5 bg-[#071019] p-4">
              <h3 className="mb-3 text-xs font-bold text-white">
                Fleet Route Optimization
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Route #1 (Zone A)</span>
                  <span className="font-semibold text-emerald-400">
                    94% Efficiency
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Route #2 (Zone B)</span>
                  <span className="font-semibold text-emerald-400">
                    92% Efficiency
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section id="analytics" className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
        <div className="card-surface grid divide-y divide-white/10 rounded-2xl p-8 text-center md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="py-4 md:py-0">
            <div className="text-4xl font-extrabold text-emerald-400">42%</div>
            <div className="mt-2 text-sm text-slate-400">
              Fuel Saved across Routes
            </div>
          </div>
          <div className="py-4 md:py-0">
            <div className="text-4xl font-extrabold text-emerald-400">94%</div>
            <div className="mt-2 text-sm text-slate-400">
              AI Classification Accuracy
            </div>
          </div>
          <div className="py-4 md:py-0">
            <div className="text-4xl font-extrabold text-emerald-400">3x</div>
            <div className="mt-2 text-sm text-slate-400">
              Faster Overflow Response
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Unified Urban Waste Intelligence
          </h2>
          <p className="mt-4 text-base text-slate-400">
            Built to keep cities clean, reduce carbon emissions, and streamline
            operations.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Card 1 */}
          <div className="card-surface flex flex-col justify-between rounded-2xl p-7 transition duration-300">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <span className="text-2xl">🤖</span>
                <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  AI Vision
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">
                AI Waste Classifier
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                Instant computer vision classification separating recyclables,
                organics, hazard waste, and e-waste at the bin.
              </p>
            </div>
            <div className="mt-6 text-xs font-semibold text-white">
              94% Accuracy
            </div>
          </div>

          {/* Card 2 */}
          <div className="card-surface flex flex-col justify-between rounded-2xl p-7 transition duration-300">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <span className="text-2xl">🗺️</span>
                <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Logistics
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">
                Smart Route Optimizer
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                Live generation of fuel-efficient collection paths based on bin
                capacities, traffic, and dynamic priority zones.
              </p>
            </div>
            <div className="mt-6 text-xs font-semibold text-white">
              42% Fuel Saved
            </div>
          </div>

          {/* Card 3 */}
          <div className="card-surface flex flex-col justify-between rounded-2xl p-7 transition duration-300">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <span className="text-2xl">📈</span>
                <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Predictive
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">
                Overflow Prediction
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                Machine learning forecasts fill spikes up to 24 hours in advance
                to dispatch crews before overflowing occurs.
              </p>
            </div>
            <div className="mt-6 text-xs font-semibold text-white">
              3x Faster Response
            </div>
          </div>

          {/* Card 4 */}
          <div className="card-surface flex flex-col justify-between rounded-2xl p-7 transition duration-300">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <span className="text-2xl">🏙️</span>
                <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Digital Twin
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">City Simulator</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                Simulate urban waste generation, fleet distribution, and
                seasonal collection impacts across neighborhoods.
              </p>
            </div>
            <div className="mt-6 text-xs font-semibold text-white">
              Real-time Modeling
            </div>
          </div>

          {/* Card 5 */}
          <div className="card-surface flex flex-col justify-between rounded-2xl p-7 transition duration-300">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <span className="text-2xl">📢</span>
                <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Civic Tech
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">
                Citizen Reports Hub
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                Empower citizens to report issues directly, feeding instant
                geotagged overflow and hazard alerts into municipal dispatch.
              </p>
            </div>
            <div className="mt-6 text-xs font-semibold text-white">
              Instant Dispatch
            </div>
          </div>

          {/* Card 6 */}
          <div className="card-surface flex flex-col justify-between rounded-2xl p-7 transition duration-300">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <span className="text-2xl">📊</span>
                <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Analytics
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">
                Operational Analytics
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                Comprehensive historical analytics on diversion rates, carbon
                savings, operational efficiency, and audit trails.
              </p>
            </div>
            <div className="mt-6 text-xs font-semibold text-white">
              Full Auditing
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section id="cta" className="mx-auto max-w-7xl px-6 pb-20 pt-4 lg:px-8">
        <div className="cta-gradient rounded-2xl px-6 py-16 text-center shadow-2xl sm:px-12">
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Ready to transform municipal waste operations?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-slate-400 sm:text-base">
            Get instant access to the Smartbin AI platform, route planner, and
            live simulator.
          </p>
          <div className="mt-8">
            <a
              href="/signup"
              className="emerald-glow inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-400"
            >
              Get Started Free Now <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#04090e]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-xs text-slate-500 sm:flex-row lg:px-8">
          <div>© 2026 Smartbin AI Platform. All rights reserved.</div>
          <div className="flex items-center gap-6">
            <a href="#" className="transition hover:text-slate-300">
              Privacy Policy
            </a>
            <a href="#" className="transition hover:text-slate-300">
              Terms of Service
            </a>
            <a href="#" className="transition hover:text-slate-300">
              Contact Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}