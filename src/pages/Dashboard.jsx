import SmartBinAssistant from "../components/ai/SmartBinAssistant";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Trash2,
  ShieldCheck,
  AlertTriangle,
  Siren,
  RefreshCw,
  MapPin,
  Layers,
  Plus,
  Minus,
  LocateFixed,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Recycle,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../style/dashboard.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const POLL_INTERVAL_MS = 8000;

const DEFAULT_WASTE_TYPES = [
  { name: "Organic", value: 45, color: "#16b86a" },
  { name: "Recyclable", value: 30, color: "#4c8dff" },
  { name: "Plastic", value: 15, color: "#ffb21a" },
  { name: "Others", value: 10, color: "#8a9db7" },
];

const getFill = (b) =>
  Math.max(
    0,
    Math.min(100, Number(b.fill_level ?? b.fill_percentage ?? b.fillLevel ?? b.fill ?? 0))
  );

const getId = (b) => b.bin_id ?? b.id ?? b.bin_number ?? "—";

const getLocation = (b) => b.location ?? b.area ?? b.zone ?? b.address ?? "Bengaluru";

const getStatus = (b) => {
  const s = String(b.status ?? "").toLowerCase();
  if (s.includes("overflow") || getFill(b) >= 90) return "Overflowing";
  if (s.includes("full") || s.includes("high") || getFill(b) >= 70) return "Nearly Full";
  return "Normal";
};

const statusClass = (s) =>
  s === "Overflowing" || s === "Open"
    ? "sb-red"
    : s === "Nearly Full" || s === "In Progress"
      ? "sb-amber"
      : s === "Resolved" || s === "Normal"
        ? "sb-green"
        : "sb-blue";

const positions = [
  [20, 25], [40, 18], [60, 29], [78, 20], [14, 55], [32, 45],
  [52, 54], [73, 48], [87, 62], [24, 76], [45, 80], [64, 72],
  [81, 83], [10, 37], [37, 32], [57, 40], [68, 18], [49, 65],
  [18, 88], [90, 38], [34, 60], [76, 34], [58, 88], [8, 67],
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [bins, setBins] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("This Week");
  const [updated, setUpdated] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [selectedBin, setSelectedBin] = useState(null);
  const [liveSync, setLiveSync] = useState(true);

  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API}/api/bins`);
      if (!response.ok) {
        throw new Error("Could not load bins. Check that backend is running.");
      }
      const data = await response.json();
      const nextBins = Array.isArray(data) ? data : data.bins ?? data.data ?? [];
      setBins(nextBins);

      try {
        const rr = await fetch(`${API}/api/reports`);
        if (rr.ok) {
          const rd = await rr.json();
          setReports(Array.isArray(rd) ? rd : rd.reports ?? rd.data ?? []);
        } else {
          setReports([]);
        }
      } catch {
        setReports([]);
      }

      setUpdated(new Date());
    } catch (e) {
      setError(e.message || "Unable to connect to the backend.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!liveSync) return;
    const timer = setInterval(() => {
      loadDashboard({ silent: true });
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [liveSync, loadDashboard]);

  const stats = useMemo(() => {
    const normal = bins.filter((b) => getStatus(b) === "Normal").length;
    const nearly = bins.filter((b) => getStatus(b) === "Nearly Full").length;
    const overflow = bins.filter((b) => getStatus(b) === "Overflowing").length;
    return { total: bins.length, normal, nearly, overflow };
  }, [bins]);

  const wasteDistribution = useMemo(() => {
    if (!bins.length) return DEFAULT_WASTE_TYPES;

    let organic = 0;
    let recyclable = 0;
    let plastic = 0;
    let others = 0;

    bins.forEach((b) => {
      const t = String(b.type ?? b.category ?? b.waste_type ?? "").toLowerCase();
      if (t.includes("organic") || t.includes("food") || t.includes("wet")) {
        organic += 1;
      } else if (
        t.includes("recycl") ||
        t.includes("paper") ||
        t.includes("metal") ||
        t.includes("glass") ||
        t.includes("dry")
      ) {
        recyclable += 1;
      } else if (t.includes("plastic") || t.includes("pet")) {
        plastic += 1;
      } else {
        others += 1;
      }
    });

    const sum = organic + recyclable + plastic + others;
    if (!sum) return DEFAULT_WASTE_TYPES;

    const pOrg = Math.round((organic / sum) * 100);
    const pRec = Math.round((recyclable / sum) * 100);
    const pPla = Math.round((plastic / sum) * 100);
    const pOth = Math.max(0, 100 - (pOrg + pRec + pPla));

    return [
      { name: "Organic", value: pOrg, color: "#16b86a" },
      { name: "Recyclable", value: pRec, color: "#4c8dff" },
      { name: "Plastic", value: pPla, color: "#ffb21a" },
      { name: "Others", value: pOth, color: "#8a9db7" },
    ];
  }, [bins]);

  const attention = useMemo(
    () =>
      [...bins]
        .filter((b) => getStatus(b) !== "Normal")
        .sort((a, b) => getFill(b) - getFill(a))
        .slice(0, 5),
    [bins]
  );

  const recentReports = reports.slice(0, 5);

  const cards = [
    {
      title: "Total Bins",
      value: stats.total,
      note: "Registered bins",
      icon: Trash2,
      tone: "green",
      tag: liveSync ? "Live" : "Paused",
    },
    {
      title: "Normal Bins",
      value: stats.normal,
      note: "Within fill threshold",
      icon: ShieldCheck,
      tone: "green",
      tag: "Normal",
    },
    {
      title: "Nearly Full",
      value: stats.nearly,
      note: "Require monitoring",
      icon: AlertTriangle,
      tone: "amber",
      tag: "Priority",
    },
    {
      title: "Overflowing",
      value: stats.overflow,
      note: "Need urgent attention",
      icon: Siren,
      tone: "red",
      tag: "Urgent",
    },
  ];

  const donutGradient = useMemo(() => {
    let acc = 0;
    const segments = wasteDistribution.map((item) => {
      const start = acc;
      acc += item.value;
      return `${item.color} ${start}% ${acc}%`;
    });
    return `conic-gradient(${segments.join(", ")})`;
  }, [wasteDistribution]);

  return (
    <div className="sb-dashboard">
      <header className="sb-welcome-bar">
        <div className="sb-welcome">
          <span className="sb-wave">👋</span>
          <div>
            <h1>Hello, Welcome back!</h1>
            <p>Here&apos;s the real-time overview of your city&apos;s waste management.</p>
          </div>
        </div>
      </header>

      <main className="sb-dashboard-content">
        {error && (
          <div className="sb-error">
            <AlertTriangle size={18} />
            <span>{error}</span>
            <button type="button" onClick={() => loadDashboard()}>
              Retry
            </button>
          </div>
        )}

        <div className="sb-topline">
          <div>
            <span className="sb-eyebrow">CITY OPERATIONS</span>
            <h2>Dashboard</h2>
            <p>Monitor bin activity and collection priorities in one place.</p>
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <button
              type="button"
              className="sb-refresh"
              onClick={() => setLiveSync((v) => !v)}
            >
              {liveSync ? "Live Sync: ON" : "Live Sync: OFF"}
            </button>
            <button
              type="button"
              className="sb-refresh"
              onClick={() => loadDashboard()}
              disabled={loading}
            >
              <RefreshCw size={16} />
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {updated && (
          <div className="sb-updated">
            <i /> Updated {updated.toLocaleTimeString()} ({period})
          </div>
        )}

        <section className="sb-kpi-grid">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <article className="sb-kpi-card" key={c.title}>
                <div className={`sb-kpi-icon ${c.tone}`}>
                  <Icon size={25} />
                </div>
                <div className="sb-kpi-main">
                  <span>{c.title}</span>
                  <strong>{c.value}</strong>
                  <small>{c.note}</small>
                </div>
                <span className={`sb-kpi-tag ${c.tone}`}>{c.tag}</span>
              </article>
            );
          })}
        </section>

        <section
          className="sb-panel smart-disposal-card"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "20px",
            flexWrap: "wrap",
            marginTop: "24px",
            padding: "24px",
            background: "#f0faf3",
            border: "1px solid #ccebd6",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                display: "grid",
                placeItems: "center",
                width: "54px",
                height: "54px",
                flexShrink: 0,
                borderRadius: "14px",
                background: "#d9f3e2",
                color: "#16865b",
              }}
            >
              <Recycle size={28} />
            </div>

            <div>
              <h3 style={{ margin: "0 0 8px", color: "#203752", fontSize: "18px" }}>
                Smart Disposal &amp; Cleaning
              </h3>
              <p style={{ margin: 0, color: "#718096", fontSize: "13px", lineHeight: 1.7 }}>
                Find collection vehicles, report roadside waste, and track your civic complaints.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="dashboard-btn dashboard-btn-primary"
            onClick={() => navigate("/smart-disposal")}
          >
            Open Smart Disposal <ArrowRight size={16} />
          </button>
        </section>

        <section className="sb-main-grid">
          <article className="sb-panel sb-map-panel">
            <div className="sb-panel-heading">
              <div>
                <h3>Bin Locations</h3>
                <p>Real-time status of all bins in the city</p>
              </div>
              <div className="sb-map-legend">
                <span>
                  <i className="dot-green" />
                  Normal
                </span>
                <span>
                  <i className="dot-amber" />
                  Nearly Full
                </span>
                <span>
                  <i className="dot-red" />
                  Overflowing
                </span>
              </div>
            </div>

            <div className="sb-city-map" style={{ overflow: "hidden", position: "relative" }}>
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  transform: `scale(${zoom})`,
                  transformOrigin: "center center",
                  transition: "transform 0.2s ease",
                }}
              >
                <div className="sb-map-grid-lines" />
                <div className="sb-road road-one" />
                <div className="sb-road road-two" />
                <div className="sb-road road-three" />
                <div className="sb-road road-four" />
                <div className="sb-map-river" />
                <div className="sb-map-label">
                  <Layers size={16} />
                </div>
                <div className="sb-city-name">Bengaluru</div>

                {bins.slice(0, 24).map((b, i) => {
                  const [x, y] = positions[i % positions.length];
                  const st = getStatus(b);
                  const markerTone =
                    st === "Overflowing"
                      ? "marker-red"
                      : st === "Nearly Full"
                        ? "marker-amber"
                        : "marker-green";

                  return (
                    <button
                      type="button"
                      key={`${getId(b)}-${i}`}
                      className={`sb-marker ${markerTone}`}
                      style={{ left: `${x}%`, top: `${y}%`, cursor: "pointer" }}
                      title={`Bin ${getId(b)} · ${getLocation(b)} · ${getFill(b)}% full`}
                      onClick={() => setSelectedBin({ bin: b, status: st, fill: getFill(b) })}
                    >
                      <Trash2 size={14} />
                    </button>
                  );
                })}

                {!bins.length && !loading && (
                  <div className="sb-map-empty">
                    Bin locations will appear here when backend data is available.
                  </div>
                )}
              </div>

              {selectedBin && (
                <div
                  style={{
                    position: "absolute",
                    bottom: "44px",
                    left: "14px",
                    zIndex: 20,
                    background: "#0f172a",
                    color: "#f8fafc",
                    border: "1px solid rgba(148, 163, 184, 0.3)",
                    borderRadius: "10px",
                    padding: "10px 12px",
                    fontSize: "12px",
                    minWidth: "200px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                    <strong>Bin #{getId(selectedBin.bin)}</strong>
                    <button
                      type="button"
                      onClick={() => setSelectedBin(null)}
                      style={{ background: "none", border: "none", color: "#cbd5e1", cursor: "pointer" }}
                      aria-label="Close bin details"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div>{getLocation(selectedBin.bin)}</div>
                  <div>
                    Fill: <strong>{selectedBin.fill}%</strong> ({selectedBin.status})
                  </div>
                </div>
              )}

              <div className="sb-map-controls">
                <button
                  type="button"
                  title="Zoom in"
                  onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                >
                  <Plus />
                </button>
                <button
                  type="button"
                  title="Zoom out"
                  onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                >
                  <Minus />
                </button>
                <button
                  type="button"
                  title="Reset view"
                  onClick={() => {
                    setZoom(1);
                    setSelectedBin(null);
                  }}
                >
                  <LocateFixed />
                </button>
              </div>

              <span className="sb-map-caption">
                <MapPin size={13} /> Bin status overview · {Math.round(zoom * 100)}%
              </span>
            </div>
          </article>

          <div className="sb-side-panels">
            <article className="sb-panel">
              <div className="sb-panel-heading">
                <div>
                  <h3>Waste Distribution</h3>
                  <p>Category breakdown across active bins</p>
                </div>
                <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                  <option>This Week</option>
                  <option>This Month</option>
                  <option>This Year</option>
                </select>
              </div>

              <div className="sb-waste-content">
                <div className="sb-donut" style={{ background: donutGradient }}>
                  <div>
                    <strong>100%</strong>
                    <span>Categories</span>
                  </div>
                </div>
                <div className="sb-waste-legend">
                  {wasteDistribution.map((w) => (
                    <div key={w.name}>
                      <span>
                        <i style={{ background: w.color }} />
                        {w.name}
                      </span>
                      <strong>{w.value}%</strong>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            <article className="sb-panel sb-collection">
              <div className="sb-panel-heading">
                <div>
                  <h3>Collection Progress</h3>
                  <p>Based on current bin status</p>
                </div>
                <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                  <option>This Week</option>
                  <option>This Month</option>
                  <option>This Year</option>
                </select>
              </div>

              <div className="sb-progress-line">
                <div>
                  <span
                    style={{
                      width: `${stats.total ? (stats.normal / stats.total) * 100 : 0}%`,
                    }}
                  />
                </div>
                <strong>
                  {stats.total ? Math.round((stats.normal / stats.total) * 100) : 0}%
                </strong>
              </div>

              <div className="sb-collection-stats">
                <div>
                  <CheckCircle2 className="green-text" />
                  <strong>{stats.normal}</strong>
                  <small>Normal</small>
                </div>
                <div>
                  <Clock3 className="amber-text" />
                  <strong>{stats.nearly}</strong>
                  <small>Pending</small>
                </div>
                <div>
                  <Trash2 className="blue-text" />
                  <strong>{stats.total}</strong>
                  <small>Total Bins</small>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section className="sb-bottom-grid">
          <article className="sb-panel sb-table-panel">
            <div className="sb-panel-heading">
              <div>
                <h3>Bins Needing Attention</h3>
                <p>Highest fill levels first</p>
              </div>
              <a href="/predictions">
                View All <ArrowRight size={15} />
              </a>
            </div>
            <div className="sb-table-scroll">
              <table className="sb-table">
                <thead>
                  <tr>
                    <th>Bin ID</th>
                    <th>Location</th>
                    <th>Fill Level</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attention.map((b, i) => {
                    const fill = getFill(b);
                    const st = getStatus(b);
                    return (
                      <tr key={`${getId(b)}-${i}`}>
                        <td className="id-cell">#{getId(b)}</td>
                        <td>{getLocation(b)}</td>
                        <td>
                          <div className="sb-fill-cell">
                            <span>{fill}%</span>
                            <div>
                              <i
                                className={
                                  fill >= 90 ? "fill-red" : fill >= 70 ? "fill-amber" : "fill-green"
                                }
                                style={{ width: `${fill}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`sb-pill ${statusClass(st)}`}>{st}</span>
                        </td>
                      </tr>
                    );
                  })}
                  {!loading && !attention.length && (
                    <tr>
                      <td colSpan="4" className="empty-cell">
                        {error ? "Unable to load bins." : "No bins currently need attention."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </article>

          <article className="sb-panel sb-table-panel">
            <div className="sb-panel-heading">
              <div>
                <h3>Recent Citizen Reports</h3>
                <p>Latest submitted reports</p>
              </div>
              <a href="/reports-history">
                View All <ArrowRight size={15} />
              </a>
            </div>
            <div className="sb-table-scroll">
              <table className="sb-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Location</th>
                    <th>Issue</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentReports.map((r, i) => {
                    const raw = String(r.status ?? "Open");
                    const s = raw.toLowerCase().includes("resolv")
                      ? "Resolved"
                      : raw.toLowerCase().includes("progress")
                        ? "In Progress"
                        : "Open";
                    return (
                      <tr key={r.id ?? r.report_id ?? i}>
                        <td className="id-cell">#{r.id ?? r.report_id ?? "—"}</td>
                        <td>{r.location ?? r.area ?? "—"}</td>
                        <td className="issue-cell">
                          {r.issue ?? r.description ?? r.title ?? "Waste report"}
                        </td>
                        <td>
                          <span className={`sb-pill ${statusClass(s)}`}>{s}</span>
                        </td>
                      </tr>
                    );
                  })}
                  {!loading && !recentReports.length && (
                    <tr>
                      <td colSpan="4" className="empty-cell">
                        No citizen reports available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </article>
        </section>

        <footer className="sb-footer">
          <span>
            <Recycle size={15} /> SmartBin AI
          </span>
          <span>Smart Waste Management Dashboard</span>
        </footer>
        <SmartBinAssistant />
      </main>
    </div>
  );
}