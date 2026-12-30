import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import {
  LayoutGrid,
  Map,
  Brain,
  GitFork,
  TrendingUp,
  FileText,
  History,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import "../style/Dashboard.css";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", path: "/dashboard", Icon: LayoutGrid },
  { id: "simulator", label: "City Simulator", path: "/city-simulator", Icon: Map },
  { id: "classifier", label: "AI Waste Classifier", path: "/ai-classifier", Icon: Brain },
  { id: "optimizer", label: "Route Optimizer", path: "/route-optimizer", Icon: GitFork },
  { id: "prediction", label: "Overflow Prediction", path: "/overflow-prediction", Icon: TrendingUp },
  { id: "reports", label: "Citizen Reports", path: "/citizen-reports", Icon: FileText },
  { id: "history", label: "Reports History", path: "/reports-history", Icon: History },
];

const CATEGORIES_BY_RANGE = {
  "This Week": [
    { label: "Organic", pct: 45, color: "#159a63" },
    { label: "Recyclable", pct: 30, color: "#3b82f6" },
    { label: "Plastic", pct: 15, color: "#f59e0b" },
    { label: "Others", pct: 10, color: "#64748b" },
  ],
  Today: [
    { label: "Organic", pct: 48, color: "#159a63" },
    { label: "Recyclable", pct: 28, color: "#3b82f6" },
    { label: "Plastic", pct: 16, color: "#f59e0b" },
    { label: "Others", pct: 8, color: "#64748b" },
  ],
  "This Month": [
    { label: "Organic", pct: 43, color: "#159a63" },
    { label: "Recyclable", pct: 32, color: "#3b82f6" },
    { label: "Plastic", pct: 14, color: "#f59e0b" },
    { label: "Others", pct: 11, color: "#64748b" },
  ],
};

const DEMO_BINS = [
  { id: "SB-104", location: "MG Road / Trinity", lat: 12.9756, lng: 77.6066, fillLevel: 94, status: "Overflowing" },
  { id: "SB-112", location: "Indiranagar 100ft Rd", lat: 12.9784, lng: 77.6408, fillLevel: 84, status: "Nearly Full" },
  { id: "SB-119", location: "Koramangala 4th Block", lat: 12.9352, lng: 77.6245, fillLevel: 79, status: "Nearly Full" },
  { id: "SB-125", location: "Jayanagar 4th Block", lat: 12.925, lng: 77.5938, fillLevel: 46, status: "Normal" },
  { id: "SB-131", location: "Hebbal Flyover", lat: 13.0358, lng: 77.597, fillLevel: 52, status: "Normal" },
  { id: "SB-138", location: "Whitefield Main Rd", lat: 12.9698, lng: 77.7499, fillLevel: 91, status: "Overflowing" },
];

const DEMO_REPORTS = [
  { id: "CR-401", location: "Indiranagar 12th Main", issue: "Lid jammed / overflow", status: "Open" },
  { id: "CR-402", location: "Koramangala Sony Signal", issue: "Roadside bag dump", status: "Assigned" },
  { id: "CR-403", location: "Jayanagar Shopping Complex", issue: "Missed morning pickup", status: "Resolved" },
];

const DEMO_STATS = {
  total: 28,
  normal: 18,
  nearlyFull: 7,
  overflowing: 3,
  liveCount: 28,
  collectionPct: 74,
};

const BENGALURU_CENTER = [12.9716, 77.5946];

function RecenterControl({ center, focusCoords }) {
  const map = useMap();
  useEffect(() => {
    if (focusCoords) {
      map.flyTo(focusCoords, 14, { duration: 0.6 });
    }
  }, [focusCoords, map]);

  return (
    <button
      type="button"
      className="db-map-recenter"
      onClick={() => map.setView(center, 12)}
      title="Recenter on Bengaluru"
    >
      ⌖
    </button>
  );
}

function markerColor(fillLevel) {
  if (fillLevel >= 90) return "#ef4444";
  if (fillLevel >= 70) return "#f59e0b";
  return "#159a63";
}

export default function Dashboard({ onNavigate }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [liveSync, setLiveSync] = useState(true);
  const [timeframe, setTimeframe] = useState("This Week");
  const [backendOnline, setBackendOnline] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [selectedBinId, setSelectedBinId] = useState("SB-104");
  const [focusCoords, setFocusCoords] = useState(null);
  const [bins, setBins] = useState(DEMO_BINS);
  const [reports, setReports] = useState(DEMO_REPORTS);
  const [stats, setStats] = useState(DEMO_STATS);

  const go = (path) => {
    if (typeof onNavigate === "function") onNavigate(path);
    else navigate(path);
  };

  const loadDashboardData = async () => {
    try {
      const baseUrl = import.meta.env?.VITE_API_URL || "";
      const res = await fetch(`${baseUrl}/api/dashboard/overview`);
      if (!res.ok) throw new Error("API unavailable");
      const data = await res.json();

      const nextBins =
        Array.isArray(data.bins) && data.bins.length
          ? data.bins.map((b, i) => ({
              id: b.id || `SB-${100 + i}`,
              location: b.location || "Bengaluru",
              lat: Number(b.lat ?? DEMO_BINS[i % DEMO_BINS.length].lat),
              lng: Number(b.lng ?? DEMO_BINS[i % DEMO_BINS.length].lng),
              fillLevel: Number(b.fillLevel ?? 50),
              status: b.status || "Normal",
            }))
          : DEMO_BINS;

      setBins(nextBins);
      setReports(Array.isArray(data.reports) && data.reports.length ? data.reports : DEMO_REPORTS);
      setStats((prev) => ({ ...prev, ...(data.stats || {}) }));
      setBackendOnline(true);
      setFetchError(false);
    } catch {
      setBackendOnline(false);
      setFetchError(true);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    if (!liveSync) return;
    const timer = setInterval(loadDashboardData, 30000);
    return () => clearInterval(timer);
  }, [liveSync]);

  const filteredBins = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? bins.filter((b) => `${b.id} ${b.location} ${b.status}`.toLowerCase().includes(q))
      : bins;
    return [...list].sort((a, b) => b.fillLevel - a.fillLevel);
  }, [bins, search]);

  const selectedBin = bins.find((b) => b.id === selectedBinId) || filteredBins[0] || DEMO_BINS[0];
  const categories = CATEGORIES_BY_RANGE[timeframe] || CATEGORIES_BY_RANGE["This Week"];

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;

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
        <nav className="db-nav" aria-label="Main Menu">
          {NAV_ITEMS.map(({ id, label, path, Icon }) => {
            const active = id === "dashboard";
            return (
              <button
                key={id}
                type="button"
                onClick={() => go(path)}
                className={`db-nav-item ${active ? "is-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="db-nav-icon" size={20} strokeWidth={1.9} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="db-main">
        <header className="db-topbar">
          <div className="db-search-box">
            <span>🔍</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SmartBin, bins, routes..."
            />
            <kbd className="db-kbd">Ctrl+K</kbd>
          </div>

          <div className="db-topbar-right">
            <div className="db-live-pill">
              <span className="db-dot" />
              {stats.liveCount} Bins Live
            </div>
            <button type="button" className="db-bell-btn" onClick={() => go("/citizen-reports")}>
              🔔
              <span className="db-badge-count">{reports.length}</span>
            </button>
            <button type="button" className="db-profile-btn" onClick={() => go("/profile")}>
              <span className="db-avatar">SB</span>
              <span className="db-profile-meta">
                <strong>SmartBin Admin</strong>
                <small>Administrator</small>
              </span>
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

          {fetchError && !backendOnline && (
            <div className="db-alert db-alert-demo" role="status">
              <div className="db-alert-left">
                <span>⚠</span>
                <span>Backend unreachable — showing Bengaluru demo bin locations &amp; metrics.</span>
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
              <p className="db-page-sub">Monitor bin activity and collection priorities in one place.</p>
            </div>

            <div className="db-actions">
              <button
                type="button"
                className={`db-sync-btn ${liveSync ? "is-on" : ""}`}
                onClick={() => setLiveSync((v) => !v)}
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
                <p>Find collection vehicles, report roadside waste, and track your civic complaints.</p>
              </div>
            </div>
            <button type="button" className="db-disposal-btn" onClick={() => go("/nearest-disposal")}>
              Open Smart Disposal →
            </button>
          </section>

          <section className="db-analytics-grid">
            <div className="db-map-card">
              <div className="db-map-header-inline">
                <div>
                  <h3>Bin Locations</h3>
                  <p>Real-time status of all bins in Bengaluru</p>
                </div>
                <div className="db-map-legend-inline">
                  <span><i style={{ background: "#159a63" }} /> Normal</span>
                  <span><i style={{ background: "#f59e0b" }} /> Nearly Full</span>
                  <span><i style={{ background: "#ef4444" }} /> Overflowing</span>
                </div>
              </div>

              <div className="db-leaflet-wrap">
                <MapContainer
                  center={BENGALURU_CENTER}
                  zoom={12}
                  scrollWheelZoom={false}
                  className="db-leaflet-map"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <RecenterControl center={BENGALURU_CENTER} focusCoords={focusCoords} />
                  {filteredBins.map((bin) => (
                    <CircleMarker
                      key={bin.id}
                      center={[bin.lat, bin.lng]}
                      radius={bin.id === selectedBin?.id ? 12 : 9}
                      pathOptions={{
                        color: "#ffffff",
                        weight: 2,
                        fillColor: markerColor(bin.fillLevel),
                        fillOpacity: 0.92,
                      }}
                      eventHandlers={{
                        click: () => setSelectedBinId(bin.id),
                      }}
                    >
                      <Popup>
                        <strong>{bin.id}</strong> — {bin.location}
                        <br />
                        Fill Level: <strong>{bin.fillLevel}%</strong> ({bin.status})
                      </Popup>
                    </CircleMarker>
                  ))}
                </MapContainer>
              </div>

              <div className="db-map-footer">
                <span>
                  📍 Selected: <strong>{selectedBin?.id}</strong> ({selectedBin?.location} · {selectedBin?.fillLevel}%)
                </span>
                <button type="button" className="db-link-btn" onClick={() => go("/city-simulator")}>
                  Full Simulator →
                </button>
              </div>
            </div>

            <div className="db-side-stack">
              <div className="db-card db-donut-card">
                <div className="db-donut-wrap">
                  <svg viewBox="0 0 140 140" className="db-donut-svg">
                    <g transform="rotate(-90 70 70)">
                      {categories.map((cat) => {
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
                  {categories.map((cat) => (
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
                    className="db-select"
                  >
                    <option>This Week</option>
                    <option>Today</option>
                    <option>This Month</option>
                  </select>
                </div>

                <div className="db-progress-row">
                  <div className="db-progress-track">
                    <div
                      className="db-progress-fill"
                      style={{ width: `${stats.collectionPct ?? 74}%` }}
                    />
                  </div>
                  <span className="db-progress-pct">{stats.collectionPct ?? 74}%</span>
                </div>

                <div className="db-mini-stats">
                  <div>
                    <span className="db-mini-icon is-green">✓</span>
                    <strong>{stats.normal}</strong>
                    <small>Normal</small>
                  </div>
                  <div>
                    <span className="db-mini-icon is-amber">◔</span>
                    <strong>{stats.nearlyFull + stats.overflowing}</strong>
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
                  <p>Highest fill levels first (click row to focus map)</p>
                </div>
                <button type="button" className="db-view-all" onClick={() => go("/route-optimizer")}>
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
                  {filteredBins.map((bin) => (
                    <tr
                      key={bin.id}
                      className="db-row-clickable"
                      onClick={() => {
                        setSelectedBinId(bin.id);
                        setFocusCoords([bin.lat, bin.lng]);
                      }}
                    >
                      <td><strong>{bin.id}</strong></td>
                      <td>{bin.location}</td>
                      <td>{bin.fillLevel}%</td>
                      <td>{bin.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="db-card">
              <div className="db-table-head">
                <div>
                  <h3>Recent Citizen Reports</h3>
                  <p>Latest submitted reports</p>
                </div>
                <button type="button" className="db-view-all" onClick={() => go("/citizen-reports")}>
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
                  {reports.map((rep) => (
                    <tr key={rep.id}>
                      <td><strong>{rep.id}</strong></td>
                      <td>{rep.location}</td>
                      <td>{rep.issue}</td>
                      <td>{rep.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="db-footer">
            <span>♻ SmartBin AI</span>
            <span>{backendOnline ? "Live Backend Sync" : "Bengaluru Demo Mode"}</span>
          </footer>
        </main>
      </div>
    </div>
  );
}