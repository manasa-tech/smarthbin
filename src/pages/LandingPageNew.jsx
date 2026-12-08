import { useNavigate } from "react-router-dom";
import "./landing-page-new.css";

export default function Landing() {
  const navigate = useNavigate();

  const features = [
    {
      icon: "🤖",
      tag: "AI VISION",
      title: "AI Waste Classifier",
      desc: "Instant computer vision classification separating recyclables, organics, hazard waste, and e-waste at the bin.",
      stats: "94% Accuracy",
    },
    {
      icon: "🗺️",
      tag: "LOGISTICS",
      title: "Smart Route Optimizer",
      desc: "Live generation of fuel-efficient collection paths based on bin capacities, traffic, and dynamic priority zones.",
      stats: "42% Fuel Saved",
    },
    {
      icon: "📈",
      tag: "PREDICTIVE",
      title: "Overflow Prediction",
      desc: "Machine learning forecasts fill spikes up to 24 hours in advance to dispatch crews before overflowing occurs.",
      stats: "3x Faster Response",
    },
    {
      icon: "🌆",
      tag: "DIGITAL TWIN",
      title: "City Simulator",
      desc: "Simulate urban waste generation, fleet distribution, and seasonal collection impacts across neighborhoods.",
      stats: "Real-time Modeling",
    },
    {
      icon: "📢",
      tag: "CIVIC TECH",
      title: "Citizen Reports Hub",
      desc: "Empower citizens to report issues directly, feeding instant geotagged overflow and hazard alerts into municipal dispatch.",
      stats: "Instant Dispatch",
    },
    {
      icon: "📊",
      tag: "ANALYTICS",
      title: "Operational Analytics",
      desc: "Comprehensive historical analytics on diversion rates, carbon savings, operational efficiency, and audit trails.",
      stats: "Full Auditing",
    },
  ];

  return (
    <div className="landing-container">
      {/* Navigation Bar */}
      <nav className="landing-navbar">
        <div className="nav-logo">
          <div className="logo-icon">
            <span className="logo-pulse" />
          </div>
          <span className="logo-text">Smartbin AI</span>
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#analytics">Analytics</a>
          <a href="#simulator">Simulator</a>
          <a href="#reports">Reports</a>
        </div>
        <div className="nav-actions">
          <button className="btn-login" onClick={() => navigate("/signup")}>
            Log In
          </button>
          <button className="btn-nav-cta" onClick={() => navigate("/signup")}>
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-dot" />
            AI-POWERED URBAN WASTE INTELLIGENCE
          </div>
          <h1 className="hero-title">
            Predictive Smart <br />
            <span>Waste Management</span> <br />
            for Modern Cities
          </h1>
          <p className="hero-subtitle">
            Monitor live bin fill levels, classify waste with computer vision,
            prevent overflows, and optimize municipal collection routes in real time.
          </p>
          <div className="hero-cta-group">
            <button className="btn-hero-primary" onClick={() => navigate("/signup")}>
              Get Started Free →
            </button>
            <button className="btn-hero-secondary" onClick={() => navigate("/signup")}>
              Watch Demo
            </button>
          </div>
        </div>

        {/* Hero Interactive Visualization / Mockup */}
        <div className="hero-visual">
          <div className="visual-card main-map-card">
            <div className="card-header">
              <span className="card-dot green" />
              <span>LIVE CITY SIMULATION MAP</span>
              <span className="live-pill">LIVE</span>
            </div>
            
            {/* Isometric City Map Graphic */}
            <div className="city-isometric-view">
              <div className="city-grid-overlay" />
              <div className="route-path-glowing" />
              
              {/* Bin Markers */}
              <div className="map-marker bin-red" style={{ top: "35%", left: "20%" }}>
                <span className="marker-ping" />
                🗑️ 94%
              </div>
              <div className="map-marker bin-yellow" style={{ top: "15%", left: "55%" }}>
                🗑️ 68%
              </div>
              <div className="map-marker bin-green" style={{ top: "55%", left: "45%" }}>
                🗑️ 24%
              </div>
              <div className="map-marker bin-green" style={{ top: "68%", left: "75%" }}>
                🗑️ 18%
              </div>
              
              {/* Truck Marker */}
              <div className="truck-marker" style={{ top: "42%", left: "38%" }}>
                🚛 Route #4
              </div>
            </div>

            {/* Float Overlay: AI Classification Widget */}
            <div className="float-widget ai-class-widget">
              <h4>AI Waste Classification</h4>
              <div className="class-item">
                <span className="label">Plastic</span>
                <span className="bar green" style={{ width: "94%" }} />
                <span className="score">94%</span>
              </div>
              <div className="class-item">
                <span className="label">Organic</span>
                <span className="bar green" style={{ width: "91%" }} />
                <span className="score">91%</span>
              </div>
              <div className="class-item">
                <span className="label">Paper</span>
                <span className="bar green" style={{ width: "95%" }} />
                <span className="score">95%</span>
              </div>
            </div>

            {/* Float Overlay: Bin Predictor Widget */}
            <div className="float-widget predictor-widget">
              <h4>Bin Fill Predictor</h4>
              <div className="predictor-stat">
                <span>Overflow Risk</span>
                <span className="risk-badge low">LOW</span>
              </div>
              <div className="mini-chart">
                <div className="chart-bar" style={{ height: "30%" }} />
                <div className="chart-bar" style={{ height: "45%" }} />
                <div className="chart-bar" style={{ height: "65%" }} />
                <div className="chart-bar" style={{ height: "40%" }} />
                <div className="chart-bar active" style={{ height: "82%" }} />
              </div>
            </div>

            {/* Float Overlay: Route Optimization Widget */}
            <div className="float-widget route-widget">
              <h4>Fleet Route Optimization</h4>
              <div className="route-item">
                <span>Route #1 (Zone A)</span>
                <span className="pct">94% Efficiency</span>
              </div>
              <div className="route-item">
                <span>Route #2 (Zone B)</span>
                <span className="pct">92% Efficiency</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="metrics-strip">
        <div className="metric-box">
          <h2>42%</h2>
          <p>Fuel Saved across Routes</p>
        </div>
        <div className="metric-divider" />
        <div className="metric-box">
          <h2>94%</h2>
          <p>AI Classification Accuracy</p>
        </div>
        <div className="metric-divider" />
        <div className="metric-box">
          <h2>3x</h2>
          <p>Faster Overflow Response</p>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="features-section">
        <div className="section-header">
          <h2>Unified Urban Waste Intelligence</h2>
          <p>Built to keep cities clean, reduce carbon emissions, and streamline operations.</p>
        </div>
        <div className="features-grid">
          {features.map((f, i) => (
            <div key={i} className="feature-card">
              <div className="card-top">
                <span className="feature-icon">{f.icon}</span>
                <span className="feature-tag">{f.tag}</span>
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              <div className="feature-footer">
                <span className="feature-stat-badge">{f.stats}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Call To Action Banner */}
      <section className="cta-banner">
        <h2>Ready to transform municipal waste operations?</h2>
        <p>Get instant access to the Smartbin AI platform, route planner, and live simulator.</p>
        <button className="btn-cta-large" onClick={() => navigate("/signup")}>
          Get Started Free Now →
        </button>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div>© {new Date().getFullYear()} Smartbin AI Platform. All rights reserved.</div>
        <div className="footer-links">
          <span>Privacy Policy</span>
          <span>Terms of Service</span>
          <span>Contact Support</span>
        </div>
      </footer>
    </div>
  );
}