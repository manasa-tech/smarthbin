import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import {
  ArrowLeft,
  Camera,
  MapPin,
  Upload,
  CheckCircle2,
  Send,
  Crosshair,
  Phone,
  ShieldAlert,
  UserCheck,
  MessageSquare,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import "../style/dashboard.css";

const WARDS = [
  {
    id: "ward-indiranagar",
    area: "Indiranagar 100ft Rd, Bengaluru",
    wardName: "Ward 80 - Hoysala Nagar (Indiranagar)",
    lat: 12.9784,
    lng: 77.6408,
    officer: {
      name: "Raghavendra K.",
      role: "BBMP Junior Health Inspector",
      phone: "+91 98450 11223",
      photo: "https://i.pravatar.cc/150?img=12",
      agency: "BBMP Solid Waste Management (East Zone)",
    },
  },
  {
    id: "ward-koramangala",
    area: "Koramangala 4th Block, Bengaluru",
    wardName: "Ward 151 - Koramangala",
    lat: 12.9352,
    lng: 77.6245,
    officer: {
      name: "Anitha S.",
      role: "BBMP Assistant Environmental Engineer",
      phone: "+91 98450 44556",
      photo: "https://i.pravatar.cc/150?img=32",
      agency: "BBMP SWM (South Zone)",
    },
  },
  {
    id: "ward-jayanagar",
    area: "Jayanagar 4th Block, Bengaluru",
    wardName: "Ward 168 - Pattabhiram Nagar (Jayanagar)",
    lat: 12.925,
    lng: 77.5938,
    officer: {
      name: "Mahesh Babu",
      role: "BBMP Senior Health Inspector",
      phone: "+91 98450 77889",
      photo: "https://i.pravatar.cc/150?img=15",
      agency: "BBMP SWM (South Zone)",
    },
  },
];

const WASTE_TYPES = [
  "Roadside Garbage Dump",
  "Overflowing Public Bin",
  "Construction / C&D Debris",
  "Plastic & Dry Waste Pile",
  "Dead Animal / Hazardous",
];

const BBMP_HELPLINE = "+91 94806 85700";

export default function ReportRoadside() {
  const navigate = useNavigate();
  const [selectedWardId, setSelectedWardId] = useState(WARDS[0].id);
  const [customLocation, setCustomLocation] = useState(WARDS[0].area);
  const [coords, setCoords] = useState({ lat: WARDS[0].lat, lng: WARDS[0].lng });
  const [wasteType, setWasteType] = useState(WASTE_TYPES[0]);
  const [responsibleNote, setResponsibleNote] = useState("Unattended public roadside / nearby commercial shop");
  const [wastePhoto, setWastePhoto] = useState(null);
  const [suspectPhoto, setSuspectPhoto] = useState(null);
  const [submitted, setSubmitted] = useState(null);

  const ward = WARDS.find((w) => w.id === selectedWardId) || WARDS[0];

  const handleWardChange = (id) => {
    const found = WARDS.find((w) => w.id === id) || WARDS[0];
    setSelectedWardId(found.id);
    setCustomLocation(found.area);
    setCoords({ lat: found.lat, lng: found.lng });
  };

  const detectGPS = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        setCustomLocation(`GPS: ${latitude.toFixed(5)}, ${longitude.toFixed(5)} (Bengaluru)`);
      },
      () => alert("Could not fetch GPS location. Please select a ward manually.")
    );
  };

  const handleFile = (e, setter) => {
    const file = e.target.files?.[0];
    if (file) setter(URL.createObjectURL(file));
  };

  const buildBbmpMessage = (ticketId) => {
    return (
      `BBMP SWM Complaint (${ticketId})\n` +
      `Waste Type: ${wasteType}\n` +
      `Location: ${customLocation}\n` +
      `Map: https://maps.google.com/?q=${coords.lat},${coords.lng}\n` +
      `Ward: ${ward.wardName}\n` +
      `Responsible Officer: ${ward.officer.name} (${ward.officer.role})\n` +
      `Source/Details: ${responsibleNote}`
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const ticketId = `BBMP-${Math.floor(100000 + Math.random() * 900000)}`;
    const message = buildBbmpMessage(ticketId);
    setSubmitted({ ticketId, message, time: new Date().toLocaleTimeString() });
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
              BBMP SWM Connect
            </div>
          </div>
        </header>

        <main className="db-content">
          <div className="db-section-head">
            <div>
              <div className="db-eyebrow">DEDICATED ROADSIDE REPORTING</div>
              <h2 className="db-page-title">Report Roadside Waste to BBMP</h2>
              <p className="db-page-sub">
                Capture the waste with exact location, view the responsible BBMP ward officer, and send the complaint directly.
              </p>
            </div>
          </div>

          {submitted && (
            <div
              className="db-card"
              style={{
                background: "#f0fdf4",
                borderColor: "#86efac",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#166534" }}>
                <CheckCircle2 size={20} />
                <div>
                  <strong>Complaint Logged &amp; Ready for BBMP</strong>
                  <div style={{ fontSize: 12 }}>
                    Ticket ID: <strong>{submitted.ticketId}</strong> · Logged at {submitted.time}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <a
                  href={`https://wa.me/${BBMP_HELPLINE.replace(/\D/g, "")}?text=${encodeURIComponent(submitted.message)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="db-disposal-btn"
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, textDecoration: "none" }}
                >
                  <MessageSquare size={14} /> Send to BBMP (WhatsApp)
                </a>
                <a
                  href={`sms:${BBMP_HELPLINE}?body=${encodeURIComponent(submitted.message)}`}
                  className="db-view-all"
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, textDecoration: "none" }}
                >
                  <Send size={14} /> Send SMS to BBMP
                </a>
              </div>
            </div>
          )}

          <section className="db-analytics-grid">
            {/* Left: Form */}
            <form
              onSubmit={handleSubmit}
              className="db-card"
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <h3 style={{ margin: 0, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
                <Camera size={16} color="#159a63" /> Roadside Waste Details
              </h3>

              {/* Waste Photo */}
              <div>
                <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 5 }}>
                  1. Upload Roadside Waste Photo *
                </label>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    padding: 14,
                    border: "1.5px dashed #cbd5e1",
                    borderRadius: 10,
                    background: "#f8fafc",
                    cursor: "pointer",
                    fontSize: 12.5,
                  }}
                >
                  <Upload size={15} color="#159a63" />
                  <span>{wastePhoto ? "Change waste photo" : "Click to upload waste photo"}</span>
                  <input type="file" accept="image/*" onChange={(e) => handleFile(e, setWastePhoto)} style={{ display: "none" }} />
                </label>
                {wastePhoto && (
                  <img
                    src={wastePhoto}
                    alt="Roadside waste"
                    style={{ width: "100%", height: 150, objectFit: "cover", borderRadius: 8, marginTop: 8 }}
                  />
                )}
              </div>

              {/* Ward + Location */}
              <div>
                <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 5 }}>
                  2. Select Bengaluru Ward
                </label>
                <select
                  value={selectedWardId}
                  onChange={(e) => handleWardChange(e.target.value)}
                  className="db-select"
                  style={{ width: "100%", padding: "9px 12px", fontSize: 13 }}
                >
                  {WARDS.map((w) => (
                    <option key={w.id} value={w.id}>{w.wardName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 5 }}>
                  Exact Location / Landmark
                </label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="text"
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                    required
                    style={{ flex: 1, padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: 8, fontSize: 13 }}
                  />
                  <button
                    type="button"
                    className="db-view-all"
                    onClick={detectGPS}
                    style={{ display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" }}
                  >
                    <Crosshair size={14} /> Use GPS
                  </button>
                </div>
              </div>

              {/* Waste Type */}
              <div>
                <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 5 }}>
                  3. Waste Type
                </label>
                <select
                  value={wasteType}
                  onChange={(e) => setWasteType(e.target.value)}
                  className="db-select"
                  style={{ width: "100%", padding: "9px 12px", fontSize: 13 }}
                >
                  {WASTE_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Responsible Source / Optional Photo */}
              <div>
                <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 5 }}>
                  4. Who is Responsible? (Note + Optional Photo)
                </label>
                <input
                  type="text"
                  value={responsibleNote}
                  onChange={(e) => setResponsibleNote(e.target.value)}
                  placeholder="e.g. Shop / apartment / unknown dumper"
                  style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: 8, fontSize: 13, marginBottom: 8 }}
                />
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 12,
                    color: "#0b6e45",
                    cursor: "pointer",
                  }}
                >
                  <Camera size={14} /> {suspectPhoto ? "Change responsible source photo" : "Attach photo of responsible source/vehicle (optional)"}
                  <input type="file" accept="image/*" onChange={(e) => handleFile(e, setSuspectPhoto)} style={{ display: "none" }} />
                </label>
                {suspectPhoto && (
                  <img
                    src={suspectPhoto}
                    alt="Responsible source"
                    style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 8, marginTop: 6 }}
                  />
                )}
              </div>

              <button
                type="submit"
                className="db-disposal-btn"
                style={{ width: "100%", padding: "11px 16px", fontSize: 13.5, display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 8 }}
              >
                <Send size={14} /> Submit &amp; Prepare BBMP Message
              </button>
            </form>

            {/* Right: Responsible Officer + Live Map */}
            <div className="db-side-stack">
              <div className="db-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, color: "#0b6e45" }}>
                  <UserCheck size={16} /> Responsible BBMP Officer
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <img
                    src={ward.officer.photo}
                    alt={ward.officer.name}
                    style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover", border: "2px solid #159a63" }}
                  />
                  <div style={{ fontSize: 12.5 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{ward.officer.name}</div>
                    <div style={{ color: "#475569" }}>{ward.officer.role}</div>
                    <div style={{ color: "#64748b", fontSize: 11.5 }}>{ward.officer.agency}</div>
                    <div style={{ marginTop: 4, display: "flex", alignItems: "center", gap: 5, color: "#159a63", fontWeight: 600 }}>
                      <Phone size={12} /> {ward.officer.phone}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 11.5, color: "#64748b", display: "flex", alignItems: "center", gap: 6, borderTop: "1px solid #e2e8f0", paddingTop: 8 }}>
                  <ShieldAlert size={13} color="#f59e0b" />
                  <span>BBMP SWM Helpline: <strong>{BBMP_HELPLINE}</strong></span>
                </div>
              </div>

              <div className="db-map-card">
                <div className="db-map-header-inline">
                  <div>
                    <h3>Pinned Complaint Location</h3>
                    <p>
                      <MapPin size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
                      {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
                    </p>
                  </div>
                </div>
                <div className="db-leaflet-wrap" style={{ minHeight: 280 }}>
                  <MapContainer
                    key={`${coords.lat}-${coords.lng}`}
                    center={[coords.lat, coords.lng]}
                    zoom={14}
                    scrollWheelZoom={false}
                    className="db-leaflet-map"
                  >
                    <TileLayer
                      attribution="&copy; OpenStreetMap"
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <CircleMarker
                      center={[coords.lat, coords.lng]}
                      radius={11}
                      pathOptions={{ color: "#fff", weight: 2, fillColor: "#ef4444", fillOpacity: 0.92 }}
                    >
                      <Popup>
                        <strong>{wasteType}</strong>
                        <br />
                        {customLocation}
                        <br />
                        Officer: {ward.officer.name}
                      </Popup>
                    </CircleMarker>
                  </MapContainer>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
