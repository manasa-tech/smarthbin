import React from "react";
import "./LandingPage.css";

const FEATURES = [
  {
    icon: "🤖",
    tag: "AI VISION",
    title: "AI Waste Classifier",
    description:
      "Instant computer vision classification separating recyclables, organics, hazard waste, and e-waste at the bin.",
    metric: "94% Accuracy",
  },
  {
    icon: "🗺️",
    tag: "LOGISTICS",
    title: "Smart Route Optimizer",
    description:
      "Live generation of fuel-efficient collection paths based on bin capacities, traffic, and dynamic priority zones.",
    metric: "42% Fuel Saved",
  },
  {
    icon: "📈",
    tag: "PREDICTIVE",
    title: "Overflow Prediction",
    description:
      "Machine learning forecasts fill spikes up to 24 hours in advance to dispatch crews before overflowing occurs.",
    metric: "3x Faster Response",
  },
  {
    icon: "🏙️",
    tag: "DIGITAL TWIN",
    title: "City Simulator",
    description:
      "Simulate urban waste generation, fleet distribution, and seasonal collection impacts across neighborhoods.",
    metric: "Real-time Modeling",
  },
  {
    icon: "📢",
    tag: "CIVIC TECH",
    title: "Citizen Reports Hub",
    description:
      "Empower citizens to report issues directly, feeding instant geotagged overflow and hazard alerts into municipal dispatch.",
    metric: "Instant Dispatch",
  },
  {
    icon: "📊",
    tag: "ANALYTICS",
    title: "Operational Analytics",
    description:
      "Comprehensive historical analytics on diversion rates, carbon savings, operational efficiency, and audit trails.",
    metric: "Full Auditing",
  },
];

export default function LandingPage({ onNavigate }) {
  const goToSignup = (e) => {
    if (typeof onNavigate === "function") {
      e.preventDefault();
      onNavigate("/signup");
    }
  };

  return (
    <div className="sb-page">
      {/* Navbar */}
      <header className="sb-navbar">
        <div className="sb-container sb-nav-inner">
          <a href="#" className="sb-brand">
            <span className="sb-brand-dot" />
            <span className="sb-brand-name">Smartbin AI</span>
          </a>

          <nav className="sb-nav-links">
            <a href="#features">Features</a>
            <a href="#analytics">Analytics</a>
            <a href="#simulator">Simulator</a>
            <a href="#features">Reports</a>
          </nav>

          <div className="sb-nav-actions">
            <a href="/signup" onClick={goToSignup} className="sb-btn sb-btn-outline">
              Log In
            </a>
            <a href="/signup" onClick={goToSignup} className="sb-btn sb-btn-primary">
              Get Started
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="simulator" className="sb-container sb-hero">
        <div className="sb-hero-left">
          <div className="sb-pill-badge">
            <span className="sb-pulse-dot" />
            AI-POWERED URBAN WASTE INTELLIGENCE
          </div>

          <h1 className="sb-hero-title">
            Predictive Smart
            <br />
            <span className="sb-text-emerald">Waste Management</span>
            <br />
            for Modern Cities
          </h1>

          <p className="sb-hero-subtitle">
            Monitor live bin fill levels, classify waste with computer vision,
            prevent overflows, and optimize municipal collection routes in real
            time.
          </p>

          <div className="sb-hero-cta">
            <a
              href="/signup"
              onClick={goToSignup}
              className="sb-btn sb-btn-primary sb-btn-lg"
            >
              Get Started Free <span aria-hidden="true">→</span>
            </a>
            <a href="#features" className="sb-btn sb-btn-dark sb-btn-lg">
              Watch Demo
            </a>
          </div>
        </div>

        {/* Right Live City Simulation Card */}
        <div className="sb-sim-card">
          <div className="sb-sim-header">
            <div className="sb-sim-title">
              <span className="sb-pulse-dot" />
              LIVE CITY SIMULATION MAP
            </div>
            <span className="sb-live-tag">LIVE</span>
          </div>

          <div className="sb-map-area">
            <svg
              className="sb-map-svg"
              viewBox="0 0 500 240"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M90 68 H320 Q348 68 348 96 V112"
                stroke="#10b981"
                strokeWidth="3"
                strokeLinecap="round"
                filter="url(#routeGlow)"
              />
              <path
                d="M348 112 V175"
                stroke="#34d399"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
                opacity="0.85"
              />
              <defs>
                <filter
                  id="routeGlow"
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

            <div className="sb-node sb-node-high" style={{ left: "16%", top: "42%" }}>
              🗑️ 94%
            </div>
            <div className="sb-node sb-node-mid" style={{ left: "58%", top: "18%" }}>
              🗑️ 68%
            </div>
            <div className="sb-node sb-node-truck" style={{ left: "40%", top: "51%" }}>
              🚚 Route #4
            </div>
            <div className="sb-node sb-node-low" style={{ left: "48%", top: "68%" }}>
              🗑️ 24%
            </div>
            <div className="sb-node sb-node-low" style={{ left: "75%", top: "77%" }}>
              🗑️ 18%
            </div>
          </div>

          <div className="sb-subpanel">
            <h3>AI Waste Classification</h3>
            <div className="sb-metric-row">
              <span>Plastic</span>
              <span className="sb-text-emerald">94%</span>
            </div>
            <div className="sb-metric-row">
              <span>Organic</span>
              <span className="sb-text-emerald">91%</span>
            </div>
            <div className="sb-metric-row">
              <span>Paper</span>
              <span className="sb-text-emerald">95%</span>
            </div>
          </div>

          <div className="sb-subpanel">
            <h3>Bin Fill Predictor</h3>
            <div className="sb-metric-row sb-mb-sm">
              <span>Overflow Risk</span>
              <span className="sb-text-emerald sb-bold">LOW</span>
            </div>
            <div className="sb-predictor-bars">
              <span className="sb-bar sb-bar-1" />
              <span className="sb-bar sb-bar-2" />
              <span className="sb-bar sb-bar-3" />
              <span className="sb-bar sb-bar-2" />
              <span className="sb-bar sb-bar-active" />
            </div>
          </div>

          <div className="sb-subpanel">
            <h3>Fleet Route Optimization</h3>
            <div className="sb-metric-row">
              <span>Route #1 (Zone A)</span>
              <span className="sb-text-emerald">94% Efficiency</span>
            </div>
            <div className="sb-metric-row">
              <span>Route #2 (Zone B)</span>
              <span className="sb-text-emerald">92% Efficiency</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section id="analytics" className="sb-container sb-stats-wrap">
        <div className="sb-stats-card">
          <div className="sb-stat-item">
            <div className="sb-stat-value">42%</div>
            <div className="sb-stat-label">Fuel Saved across Routes</div>
          </div>
          <div className="sb-stat-item">
            <div className="sb-stat-value">94%</div>
            <div className="sb-stat-label">AI Classification Accuracy</div>
          </div>
          <div className="sb-stat-item">
            <div className="sb-stat-value">3x</div>
            <div className="sb-stat-label">Faster Overflow Response</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="sb-container sb-features-section">
        <div className="sb-section-header">
          <h2>Unified Urban Waste Intelligence</h2>
          <p>
            Built to keep cities clean, reduce carbon emissions, and streamline
            operations.
          </p>
        </div>

        <div className="sb-features-grid">
          {FEATURES.map((item) => (
            <article key={item.title} className="sb-feature-card">
              <div>
                <div className="sb-feature-top">
                  <span className="sb-feature-icon">{item.icon}</span>
                  <span className="sb-feature-tag">{item.tag}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
              <div className="sb-feature-metric">{item.metric}</div>
            </article>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="sb-container sb-cta-wrap">
        <div className="sb-cta-card">
          <h2>Ready to transform municipal waste operations?</h2>
          <p>
            Get instant access to the Smartbin AI platform, route planner, and
            live simulator.
          </p>
          <a
            href="/signup"
            onClick={goToSignup}
            className="sb-btn sb-btn-primary sb-btn-lg"
          >
            Get Started Free Now <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="sb-footer">
        <div className="sb-container sb-footer-inner">
          <div>© 2026 Smartbin AI Platform. All rights reserved.</div>
          <div className="sb-footer-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}