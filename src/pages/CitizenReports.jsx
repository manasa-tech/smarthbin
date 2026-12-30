import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import {
  ArrowLeft,
  Camera,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Upload,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import "../style/dashboard.css";

const INITIAL_REPORTS = [
  {
    id: "CR-401",
    location: "Indiranagar 12th Main, Bengaluru",
    category: "Mixed Waste / Plastic",
    severity: "High",
    status: "Pending Pickup",
    time: "15 mins ago",
  },
  {
    id: "CR-398",
    location: "Koramangala 4th Block",
    category: "Roadside Dumping",
    severity: "Medium",
    status: "Assigned to VEH-112",
    time: "1 hour ago",
  },
];

const WASTE_CATEGORIES = [
  "Mixed Waste / Plastic",
  "Overflowing Bin",
  "Construction Debris",
  "Organic / Food Waste",
  "E-Waste / Hazardous",
];

const SEVERITIES = ["Low", "Medium", "High"];

export default function CitizenReports() {
  const navigate = useNavigate();
  const [location, setLocation] = useState("Indiranagar 12th Main, Bengaluru");
  const [category, setCategory] = useState(WASTE_CATEGORIES[0]);
  const [severity, setSeverity] = useState("High");
  const [notes, setNotes] = useState("");
  const [photoPreview, setPhotoPreview] = useState(null);
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [ticketId, setTicketId] = useState(null);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newId = `CR-${Math.floor(402 + Math.random() * 500)}`;
    const newReport = {
      id: newId,
      location,
      category,
      severity,
      status: "Pending Pickup",
      time: "Just now",
    };
    setReports((prev) => [newReport, ...prev]);
    setTicketId(newId);
    setNotes("");
  };

  const severityColor = (sev) => {
    if (sev === "High") return "#ef4444";
    if (sev === "Medium") return "#f59e0b";
    return "#159a63";
  };

  return (
    <div className="db-shell">
      <div className="db-main">
        <header className="db-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              className="db-view-all"
              onClick={() => navigate("/nearest-disposal")}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <ArrowLeft size={14} /> Back
            </button>
            <strong style={{ fontSize: 14 }}>Report Roadside Waste</strong>
          </div>

          <div className="db-topbar-right">
            <div className="db-live-pill">
              <span className="db-dot" />
              {reports.length} Active Reports
            </div>
          </div>
        </header>

        <main className="db-content">
          <div className="db-section-head">
            <div>
              <div className="db-eyebrow">CIVIC ISSUE INTAKE</div>
              <h2 className="db-page-title">Report Roadside Waste</h2>
              <p className="db-page-sub">
                Upload a photo and pin garbage hotspots on public roads for fast municipal cleanup.
              </p>
            </div>
          </div>

          {ticketId && (
            <div
              className="db-card"
              style={{
                background: "#f0fdf4",
                borderColor: "#86efac",
                display: "flex",
                alignItems: "center",
                gap: 10,
                color: "#166534",
              }}
            >
              <CheckCircle2 size={18} />
              <span>
                Report submitted! Ticket ID: <strong>{ticketId}</strong> — queued for cleanup.
              </span>
            </div>
          )}

          <section className="db-analytics-grid">
            {/* Left: Report Form */}
            <form
              onSubmit={handleSubmit}
              className="db-card"
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <h3 style={{ margin: 0, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
                <Camera size={16} color="#159a63" /> Intake Details
              </h3>

              {/* Photo Upload */}
              <div>
                <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 6 }}>
                  Upload Photo of Waste Hotspot
                </label>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    padding: "18px",
                    border: "1.5px dashed #cbd5e1",
                    borderRadius: 10,
                    background: "#f8fafc",
                    cursor: "pointer",
                    fontSize: 12.5,
                    color: "#475569",
                  }}
                >
                  <Upload size={16} color="#159a63" />
                  <span>{photoPreview ? "Change uploaded photo" : "Click to upload or capture photo"}</span>
                  <input type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: "none" }} />
                </label>
              </div>

              {/* Location */}
              <div>
                <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 5 }}>
                  Location / Landmark
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    border: "1px solid #cbd5e1",
                    borderRadius: 8,
                    fontSize: 13,
                  }}
                />
              </div>

              {/* Waste Category */}
              <div>
                <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 5 }}>
                  Waste Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="db-select"
                  style={{ width: "100%", padding: "9px 12px", fontSize: 13 }}
                >
                  {WASTE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Severity */}
              <div>
                <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 6 }}>
                  Severity
                </label>
                <div style={{ display: "flex", gap: 8 }}>
                  {SEVERITIES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSeverity(s)}
                      className="db-view-all"
                      style={{
                        flex: 1,
                        background: severity === s ? severityColor(s) : "#ffffff",
                        color: severity === s ? "#ffffff" : "#334155",
                        borderColor: severity === s ? severityColor(s) : "#cbd5e1",
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 5 }}>
                  Additional Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Near metro pillar, blocking footpath..."
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    border: "1px solid #cbd5e1",
                    borderRadius: 8,
                    fontSize: 12.5,
                    resize: "vertical",
                  }}
                />
              </div>

              <button
                type="submit"
                className="db-disposal-btn"
                style={{ width: "100%", padding: "11px 16px", fontSize: 13.5 }}
              >
                Submit Report
              </button>
            </form>

            {/* Right: Preview + Live Queue */}
            <div className="db-side-stack">
              <div className="db-map-card">
                <div className="db-map-header-inline">
                  <div>
                    <h3>Geo-Location &amp; Preview</h3>
                    <p>
                      <MapPin size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
                      {location}
                    </p>
                  </div>
                </div>

                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="Uploaded waste preview"
                    style={{
                      width: "100%",
                      height: 140,
                      objectFit: "cover",
                      borderRadius: 8,
                      marginBottom: 10,
                    }}
                  />
                )}

                <div className="db-leaflet-wrap" style={{ minHeight: 200 }}>
                  <MapContainer
                    center={[12.9784, 77.6408]}
                    zoom={13}
                    scrollWheelZoom={false}
                    className="db-leaflet-map"
                  >
                    <TileLayer
                      attribution="&copy; OpenStreetMap"
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <CircleMarker
                      center={[12.9784, 77.6408]}
                      radius={10}
                      pathOptions={{
                        color: "#ffffff",
                        weight: 2,
                        fillColor: severityColor(severity),
                        fillOpacity: 0.92,
                      }}
                    >
                      <Popup>
                        <strong>{category}</strong>
                        <br />
                        Severity: {severity}
                      </Popup>
                    </CircleMarker>
                  </MapContainer>
                </div>
              </div>

              <div className="db-card">
                <h3 style={{ margin: "0 0 10px", fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                  <AlertTriangle size={15} color="#f59e0b" /> Live Report Queue
                </h3>
                <table className="db-table">
                  <thead>
                    <tr>
                      <th>Ticket</th>
                      <th>Category</th>
                      <th>Severity</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((r) => (
                      <tr key={r.id}>
                        <td><strong>{r.id}</strong></td>
                        <td>{r.category}</td>
                        <td>
                          <span style={{ color: severityColor(r.severity), fontWeight: 600 }}>
                            {r.severity}
                          </span>
                        </td>
                        <td>{r.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
