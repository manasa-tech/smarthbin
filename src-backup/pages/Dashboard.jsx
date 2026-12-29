import React, { useEffect, useState } from "react";
import "../style/Dashboard.css";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: "⊞" },
  { id: "simulator", label: "City Simulator", path: "/city-simulator", icon: "🗺" },
  { id: "classifier", label: "AI Waste Classifier", path: "/ai-classifier", icon: "♻" },
  { id: "optimizer", label: "Route Optimizer", path: "/route-optimizer", icon: "☍" },
  { id: "prediction", label: "Overflow Prediction", path: "/overflow-prediction", icon: "📈" },
  { id: "reports", label: "Citizen Reports", path: "/citizen-reports", icon: "📄" },
  { id: "history", label: "Reports History", path: "/reports-history", icon: "🕒" },
];

const CATEGORIES = [
  { label: "Organic", pct: 45, color: "#159a63" },
  { label: "Recyclable", pct: 30, color: "#3b82f6" },
  { label: "Plastic", pct: 15, color: "#f59e0b" },
  { label: "Others", pct: 10, color: "#64748b" },
];

export default function Dashboard({ onNavigate }) {
  const [search, setSearch] = useState("");
  const [liveSync, setLiveSync] = useState(true);
  const [timeframe, setTimeframe] = useState("This Week");
  const [zoom, setZoom] = useState(1);
  const [fetchError, setFetchError] = useState(true);
  const [bins, setBins] = useState([]);
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    normal: 0,
    nearlyFull: 0,
    overflowing: 0,
    liveCount: 28,
  });

  const navigate = (path) => {
    if (typeof onNavigate === "function") {
      onNavigate(path);
    } else {
      window.location.assign(path);
    }
  };

  const loadDashboardData = async () => {
    setFetchError(false);
    try {
      const baseUrl = import.meta.env?.VITE_API_URL || "";
      const res = await fetch(`${baseUrl}/api/dashboard/overview`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setBins(Array.isArray(data.bins) ? data.bins : []);
      setReports(Array.isArray(data.reports) ? data.reports : []);
      if (data.stats) setStats((prev) => ({ ...prev, ...data.stats }));
    } catch {
      setFetchError(true);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    if (!liveSync) return;
    const id = setInterval(loadDashboardData, 30000);
    return () => clearInterval(id);
  }, [liveSync]);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;

  const filteredBins = bins.filter((b) =>
    `${b.id ?? ""} ${b.location ?? ""}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="db-shell">
      <aside className="db-sidebar">
        <div className="db-brand">
          <div className="db-brand-icon">🗑</div>
          <div>
            <div className="db-brand-title">SmartBin</div>
            <div className="db-brand-sub">Smart Waste Management</div>
          </div>
        </div>

        <div className="db-nav-heading">MAIN MENU</div>
        <nav className="db-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.path)}
              className={`db-nav-item ${item.id === "dashboard" ? "is-active" : ""}`}
            >
              <span className="db-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="db-main">
        <header className="db-topbar">
          <div className="db-search-box">
            <span className="db-search-icon">🔍</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SmartBin, bins, routes..."
              aria-label="Search SmartBin, bins, routes"
            />
            <kbd className="db-kbd">Ctrl+K</kbd>
          </div>

          <div className="db-topbar-right">
            <div className="db-live-pill">
              <span className="db-dot" />
              {stats.liveCount} Bins Live
            </div>

            <button
              type="button"
              className="db-bell-btn"
              aria-label="Notifications"
              onClick={() => navigate("/citizen-reports")}
            >
              🔔
              <span className="db-badge-count">2</span>
            </button>

            <button
              type="button"
              className="db-profile-btn"
              onClick={() => navigate("/profile")}
            >
              <span className="db-avatar">SB</span>
              <span className="db-profile-meta">
                <strong>SmartBin Admin</strong>
                <small>Administrator</small>
              </span>
              <span className="db-chevron">⌄</span>
            </button>
          </div>
        </header>

        <main className="db-content">
          <section className="db-welcome">
            <span className="db-wave" aria-hidden="true">👋</span>
            <div>
              <h1>Hello, Welcome back!</h1>
              <p>Here&apos;s the real-time overview of your city&apos;s waste management.</p>
            </div>
          </section>

          {fetchError && (
            <div className="db-alert" role="alert">
              <div className="db-alert-left">
                <span className="db-alert-icon">⚠</span>
                <span>Failed to fetch</span>
              </div>
              <button type="button" className="db-retry-btn" onClick={loadDashboardData}>
                Retry
              </button>
            </div>
          )}

          <section className="db-section-head">
            <div>
              <div className="db-eyebrow">CITY OPERATIONS</div>
              <h2 className="db-page-title">Dashboard</h2>
              <p className="db-page-sub">
                Monitor bin activity and collection priorities in one place.
              </p>
            </div>

            <div className="db-actions">
              <button
                type="button"
                className={`db-sync-btn ${liveSync ? "is-on" : ""}`}
                onClick={() => setLiveSync((prev) => !prev)}
              >
                <span className="db-sync-dot" />
                Live Sync: {liveSync ? "ON" : "OFF"}
              </button>
              <button type="button" className="db-refresh-btn" onClick={loadDashboardData}>
                ↻ Refresh
              </button>
            </div>
          </section>

          <section className="db-kpi-grid">
            <div className="db-kpi-card">
              <div className="db-kpi-icon is-green">🗑</div>
              <div>
                <div className="db-kpi-top">
                  <span>Total Bins</span>
                  <span className="db-tag is-green">Live</span>
                </div>
                <div className="db-kpi-value">{stats.total}</div>
                <div className="db-kpi-sub">Registered bins</div>
              </div>
            </div>

            <div className="db-kpi-card">
              <div className="db-kpi-icon is-mint">🛡</div>
              <div>
                <div className="db-kpi-top">
                  <span>Normal Bins</span>
                  <span className="db-tag is-green">Normal</span>
                </div>
                <div className="db-kpi-value">{stats.normal}</div>
                <div className="db-kpi-sub">Within fill threshold</div>
              </div>
            </div>

            <div className="db-kpi-card">
              <div className="db-kpi-icon is-amber">⚠</div>
              <div>
                <div className="db-kpi-top">
                  <span>Nearly Full</span>
                  <span className="db-tag is-amber">Priority</span>
                </div>
                <div className="db-kpi-value">{stats.nearlyFull}</div>
                <div className="db-kpi-sub">Require monitoring</div>
              </div>
            </div>

            <div className="db-kpi-card">
              <div className="db-kpi-icon is-rose">🚨</div>
              <div>
                <div className="db-kpi-top">
                  <span>Overflowing</span>
                  <span className="db-tag is-rose">Urgent</span>
                </div>
                <div className="db-kpi-value">{stats.overflowing}</div>
                <div className="db-kpi-sub">Need urgent attention</div>
              </div>
            </div>
          </section>

          <section className="db-disposal-banner">
            <div className="db-disposal-left">
              <div className="db-disposal-icon">♻</div>
              <div>
                <h3>Smart Disposal &amp; Cleaning</h3>
                <p>
                  Find collection vehicles, report roadside waste, and track your civic complaints.
                </p>
              </div>
            </div>
            <button
              type="button"
              className="db-disposal-btn"
              onClick={() => navigate("/nearest-disposal")}
            >
              Open Smart Disposal →
            </button>
          </section>

          <section className="db-analytics-grid">
            <div className="db-map-card">
              <div
                className="db-map-canvas"
                style={{ transform: `scale(${zoom})` }}
              >
                <button
                  type="button"
                  className="db-layers-btn"
                  aria-label="Map layers"
                  onClick={() => setZoom(1)}
                >
                  Layers
                </button>

                <div className="db-map-overlay">
                  <p>Bin locations will appear here when backend data is available.</p>
                  <span>Bengaluru</span>
                </div>

                <div className="db-zoom-controls">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.25, +(z + 0.1).toFixed(2)))}
                    aria-label="Zoom in"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.9, +(z - 0.1).toFixed(2)))}
                    aria-label="Zoom out"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    aria-label="Reset view"
                  >
                    ⌖
                  </button>
                </div>
              </div>

              <div className="db-map-footer">
                <span>📍 Bin status overview · 100%</span>
              </div>
            </div>

            <div className="db-side-stack">
              <div className="db-card db-donut-card">
                <div className="db-donut-wrap">
                  <svg viewBox="0 0 140 140" className="db-donut-svg">
                    <g transform="rotate(-90 70 70)">
                      {CATEGORIES.map((cat) => {
                        const dash = (cat.pct / 100) * circumference;
                        const offset = -(cumulativePct / 100) * circumference;
                        cumulativePct += cat.pct;
                        return (
                          <circle
                            key={cat.label}
                            cx="70"
                            cy="70"
                            r={radius}
                            fill="none"
                            stroke={cat.color}
                            strokeWidth="18"
                            strokeDasharray={`${dash} ${circumference}`}
                            strokeDashoffset={offset}
                          />
                        );
                      })}
                    </g>
                  </svg>
                  <div className="db-donut-center">
                    <strong>100%</strong>
                    <span>Categories</span>
                  </div>
                </div>

                <ul className="db-legend">
                  {CATEGORIES.map((cat) => (
                    <li key={cat.label}>
                      <span className="db-legend-name">
                        <i style={{ backgroundColor: cat.color }} />
                        {cat.label}
                      </span>
                      <strong>{cat.pct}%</strong>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="db-card db-progress-card">
                <div className="db-progress-head">
                  <div>
                    <h3>Collection Progress</h3>
                    <p>Based on current bin status</p>
                  </div>
                  <select
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    aria-label="Collection timeframe"
                    className="db-select"
                  >
                    <option>This Week</option>
                    <option>Today</option>
                    <option>This Month</option>
                  </select>
                </div>

                <div className="db-progress-row">
                  <div className="db-progress-track">
                    <div className="db-progress-fill" style={{ width: "0%" }} />
                  </div>
                  <span className="db-progress-pct">0%</span>
                </div>

                <div className="db-mini-stats">
                  <div>
                    <span className="db-mini-icon is-green">✓</span>
                    <strong>{stats.normal}</strong>
                    <small>Normal</small>
                  </div>
                  <div>
                    <span className="db-mini-icon is-amber">◔</span>
                    <strong>{stats.nearlyFull}</strong>
                    <small>Pending</small>
                  </div>
                  <div>
                    <span className="db-mini-icon is-slate">🗑</span>
                    <strong>{stats.total}</strong>
                    <small>Total Bins</small>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="db-tables-grid">
            <div className="db-card">
              <div className="db-table-head">
                <div>
                  <h3>Bins Needing Attention</h3>
                  <p>Highest fill levels first</p>
                </div>
                <button
                  type="button"
                  className="db-view-all"
                  onClick={() => navigate("/route-optimizer")}
                >
                  View All →
                </button>
              </div>
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Bin ID</th>
                    <th>Location</th>
                    <th>Fill Level</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBins.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="db-empty">
                        Unable to load bins.
                      </td>
                    </tr>
                  ) : (
                    filteredBins.map((bin) => (
                      <tr key={bin.id}>
                        <td>{bin.id}</td>
                        <td>{bin.location}</td>
                        <td>{bin.fillLevel}%</td>
                        <td>{bin.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="db-card">
              <div className="db-table-head">
                <div>
                  <h3>Recent Citizen Reports</h3>
                  <p>Latest submitted reports</p>
                </div>
                <button
                  type="button"
                  className="db-view-all"
                  onClick={() => navigate("/citizen-reports")}
                >
                  View All →
                </button>
              </div>
              <table className="db-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Location</th>
                    <th>Issue</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="db-empty">
                        No citizen reports available yet.
                      </td>
                    </tr>
                  ) : (
                    reports.map((rep) => (
                      <tr key={rep.id}>
                        <td>{rep.id}</td>
                        <td>{rep.location}</td>
                        <td>{rep.issue}</td>
                        <td>{rep.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="db-footer">
            <span>♻ SmartBin AI</span>
            <span>Smart Waste Management Dashboard</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
