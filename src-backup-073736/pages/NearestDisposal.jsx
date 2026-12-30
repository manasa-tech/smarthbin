import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import {
  Truck,
  Camera,
  MapPin,
  CalendarClock,
  ArrowRight,
  ArrowLeft,
  Recycle,
  ShieldCheck,
  Clock,
  Trash2,
  Navigation,
  CreditCard,
  QrCode,
  CheckCircle2,
  LayoutGrid,
  Map,
  Brain,
  GitFork,
  TrendingUp,
  FileText,
  History,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import "../style/dashboard.css";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", path: "/dashboard", Icon: LayoutGrid },
  { id: "simulator", label: "City Simulator", path: "/city-simulator", Icon: Map },
  { id: "classifier", label: "AI Waste Classifier", path: "/ai-classifier", Icon: Brain },
  { id: "optimizer", label: "Route Optimizer", path: "/route-optimizer", Icon: GitFork },
  { id: "prediction", label: "Overflow Prediction", path: "/overflow-prediction", Icon: TrendingUp },
  { id: "reports", label: "Citizen Reports", path: "/citizen-reports", Icon: FileText },
  { id: "history", label: "Reports History", path: "/reports-history", Icon: History },
];

const VEHICLES = [
  { id: "VEH-104", driver: "Ramesh K.", route: "Indiranagar 100ft Rd -> HAL", nextStop: "CMH Road Metro", eta: "12 mins", load: 62, status: "En Route", lat: 12.9784, lng: 77.6408 },
  { id: "VEH-112", driver: "Suresh M.", route: "Koramangala 4th -> 6th Block", nextStop: "Sony World Signal", eta: "18 mins", load: 45, status: "Collecting", lat: 12.9352, lng: 77.6245 },
  { id: "VEH-119", driver: "Mahesh P.", route: "Jayanagar 4th -> Basavanagudi", nextStop: "Cool Joint Circle", eta: "24 mins", load: 78, status: "Nearly Full", lat: 12.925, lng: 77.5938 },
  { id: "VEH-126", driver: "Kiran S.", route: "MG Road -> Shivajinagar", nextStop: "Trinity Circle", eta: "9 mins", load: 30, status: "En Route", lat: 12.9756, lng: 77.6066 },
];

const DWCC_CENTERS = [
  { id: "DWCC-01", name: "Indiranagar Dry Waste Collection Centre", area: "Indiranagar 100ft Rd", category: "Dry / Recyclable", accepted: "Paper, Cardboard, Plastic, Glass", distance: "1.4 km", hours: "Open till 6:00 PM", lat: 12.9784, lng: 77.6408 },
  { id: "DWCC-02", name: "Koramangala 4th Block Transfer Hub", area: "Koramangala 4th Block", category: "Mixed / Bulk", accepted: "Furniture, Metal, Bulk Dry Waste", distance: "2.8 km", hours: "Open till 7:00 PM", lat: 12.9352, lng: 77.6245 },
  { id: "DWCC-03", name: "MG Road E-Waste & Recycling Booth", area: "Central Bengaluru", category: "E-Waste", accepted: "Phones, Batteries, Chargers, Appliances", distance: "1.9 km", hours: "Open till 5:00 PM", lat: 12.9756, lng: 77.6066 },
  { id: "DWCC-04", name: "Jayanagar 4th Block DWCC", area: "Jayanagar", category: "Dry / Recyclable", accepted: "Paper, PET Bottles, Tin, Textiles", distance: "3.2 km", hours: "Open till 6:30 PM", lat: 12.925, lng: 77.5938 },
];

const DWCC_FILTERS = ["All", "Dry / Recyclable", "E-Waste", "Mixed / Bulk"];

const PICKUP_CATEGORIES = [
  { id: "furniture", label: "Furniture / Mattresses", baseFee: 250 },
  { id: "ewaste", label: "E-Waste & Appliances", baseFee: 150 },
  { id: "garden", label: "Garden / Yard Waste", baseFee: 100 },
  { id: "debris", label: "Construction Debris", baseFee: 350 },
  { id: "mixed", label: "Mixed Bulk Waste", baseFee: 200 },
];

const TIME_SLOTS = ["8:00 AM - 10:00 AM", "10:00 AM - 12:00 PM", "2:00 PM - 4:00 PM", "4:00 PM - 6:00 PM"];
const SURCHARGE = 25;

export default function NearestDisposal() {
  const navigate = useNavigate();
  const [view, setView] = useState("hub"); // "hub" | "vehicles" | "dwcc" | "pickup"

  const [selectedVehicleId, setSelectedVehicleId] = useState(VEHICLES[0].id);
  const selectedVehicle = VEHICLES.find((v) => v.id === selectedVehicleId) || VEHICLES[0];

  const [dwccFilter, setDwccFilter] = useState("All");
  const [selectedCenterId, setSelectedCenterId] = useState(DWCC_CENTERS[0].id);
  const filteredCenters = useMemo(
    () => (dwccFilter === "All" ? DWCC_CENTERS : DWCC_CENTERS.filter((c) => c.category === dwccFilter)),
    [dwccFilter]
  );
  const selectedCenter = filteredCenters.find((c) => c.id === selectedCenterId) || filteredCenters[0] || DWCC_CENTERS[0];

  const [address, setAddress] = useState("Indiranagar 100ft Rd, Bengaluru");
  const [categoryId, setCategoryId] = useState(PICKUP_CATEGORIES[0].id);
  const [date, setDate] = useState("2026-12-30");
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [receipt, setReceipt] = useState(null);

  const category = PICKUP_CATEGORIES.find((c) => c.id === categoryId) || PICKUP_CATEGORIES[0];
  const subtotal = category.baseFee + SURCHARGE;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  const markerColor = (load) => (load >= 75 ? "#ef4444" : load >= 55 ? "#f59e0b" : "#159a63");

  const handleConfirmPickup = (e) => {
    e.preventDefault();
    setReceipt({
      refId: `SB-PK-${Math.floor(100000 + Math.random() * 900000)}`,
      address,
      category: category.label,
      date,
      slot,
      paymentMethod: paymentMethod === "upi" ? "UPI / QR Code" : "Credit / Debit Card",
      total,
    });
  };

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
          {NAV_ITEMS.map(({ id, label, path, Icon }) => (
            <button key={id} type="button" onClick={() => navigate(path)} className="db-nav-item">
              <Icon className="db-nav-icon" size={18} strokeWidth={1.9} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="db-main">
        <header className="db-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {view !== "hub" ? (
              <button
                type="button"
                className="db-view-all"
                onClick={() => setView("hub")}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <ArrowLeft size={14} /> Back to Smart Disposal
              </button>
            ) : (
              <div className="db-search-box">
                <span>🔍</span>
                <input type="text" placeholder="Search SmartBin, bins, routes..." />
                <kbd className="db-kbd">Ctrl+K</kbd>
              </div>
            )}
          </div>

          <div className="db-topbar-right">
            <div className="db-live-pill">
              <span className="db-dot" />
              28 Bins Live
            </div>
            <button type="button" className="db-refresh-btn" onClick={() => navigate("/dashboard")}>
              ← Dashboard
            </button>
          </div>
        </header>

        <main className="db-content">
          {view === "hub" && (
            <>
              <div className="db-section-head">
                <div>
                  <div className="db-eyebrow">♻ SMARTBIN CIVIC CONNECT</div>
                  <h2 className="db-page-title">Smart Disposal &amp; Cleaning</h2>
                  <p className="db-page-sub">Dispose waste easily. Report roadside waste. Keep your city clean.</p>
                </div>
                <span className="db-view-all" style={{ cursor: "default" }}>
                  <MapPin size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
                  Bengaluru, India
                </span>
              </div>

              <section
                style={{
                  background: "linear-gradient(135deg, #0b6e45 0%, #159a63 100%)",
                  color: "#ffffff",
                  borderRadius: "14px",
                  padding: "24px 28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "20px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <span style={{ display: "inline-block", fontSize: "10px", fontWeight: 700, letterSpacing: "0.08em", background: "rgba(255,255,255,0.16)", padding: "4px 10px", borderRadius: "999px", marginBottom: "10px" }}>
                    CLEANER CITY INITIATIVE
                  </span>
                  <h1 style={{ margin: 0, fontSize: "24px", lineHeight: 1.2 }}>
                    Cleaner Streets.<br />Stronger Communities.
                  </h1>
                  <p style={{ margin: "8px 0 0", fontSize: "12.5px", opacity: 0.92 }}>
                    Find collection vehicles, locate DWCC recycling hubs, find BBMP dump spots under 1 km, and book bulk waste pickups in one place.
                  </p>
                </div>
                <div style={{ textAlign: "center", opacity: 0.95 }}>
                  <Truck size={56} strokeWidth={1.6} />
                  <div style={{ marginTop: 4 }}><Recycle size={22} /></div>
                </div>
              </section>

              <section className="db-kpi-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
                <div className="db-kpi-card">
                  <div className="db-kpi-icon is-green"><Truck size={18} /></div>
                  <div>
                    <div className="db-kpi-value">{VEHICLES.length}</div>
                    <div className="db-kpi-sub">Active vehicles nearby</div>
                  </div>
                </div>
                <div className="db-kpi-card">
                  <div className="db-kpi-icon is-mint"><MapPin size={18} /></div>
                  <div>
                    <div className="db-kpi-value">{DWCC_CENTERS.length}</div>
                    <div className="db-kpi-sub">DWCC &amp; recycling hubs</div>
                  </div>
                </div>
                <div className="db-kpi-card">
                  <div className="db-kpi-icon is-green"><ShieldCheck size={18} /></div>
                  <div>
                    <div className="db-kpi-value">Live</div>
                    <div className="db-kpi-sub">Pickup &amp; route status</div>
                  </div>
                </div>
              </section>

              <div>
                <h3 style={{ margin: "4px 0 2px", fontSize: "15.5px" }}>What would you like to do?</h3>
                <p className="db-page-sub" style={{ marginBottom: "12px" }}>Select a service below.</p>
                <div className="db-kpi-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                  <div className="db-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="db-kpi-icon is-green"><Truck size={18} /></div>
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: 700 }}>Nearby Collection Vehicles</h4>
                    <p className="db-page-sub" style={{ flex: 1 }}>Find collection vehicles and track upcoming stops with live ETA.</p>
                    <button type="button" className="db-disposal-btn" style={{ width: "100%", display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 6 }} onClick={() => setView("vehicles")}>
                      Find Vehicles <ArrowRight size={13} />
                    </button>
                  </div>

                  <div className="db-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="db-kpi-icon is-green"><Camera size={18} /></div>
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: 700 }}>Report Roadside Waste</h4>
                    <p className="db-page-sub" style={{ flex: 1 }}>Upload a photo and report garbage dumped on public roads.</p>
                    <button type="button" className="db-disposal-btn" style={{ width: "100%", display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 6 }} onClick={() => navigate("/report-roadside")}>
                      Report Now <ArrowRight size={13} />
                    </button>
                  </div>

                  <div className="db-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="db-kpi-icon is-green"><MapPin size={18} /></div>
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: 700 }}>Find Drop-Off Centers (DWCC)</h4>
                    <p className="db-page-sub" style={{ flex: 1 }}>Locate Dry Waste Collection Centres and e-waste booths.</p>
                    <button type="button" className="db-disposal-btn" style={{ width: "100%", display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 6 }} onClick={() => setView("dwcc")}>
                      View Centers <ArrowRight size={13} />
                    </button>
                  </div>

                  <div className="db-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="db-kpi-icon is-green"><CalendarClock size={18} /></div>
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: 700 }}>Schedule Bulk Pickup</h4>
                    <p className="db-page-sub" style={{ flex: 1 }}>Book doorstep collection for furniture, garden, or e-waste (fee applies).</p>
                    <button type="button" className="db-disposal-btn" style={{ width: "100%", display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 6 }} onClick={() => setView("pickup")}>
                      Book &amp; Pay <ArrowRight size={13} />
                    </button>
                  </div>

                  <div className="db-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="db-kpi-icon is-green"><Trash2 size={18} /></div>
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: 700 }}>Nearby BBMP Dump (&lt; 1 km)</h4>
                    <p className="db-page-sub" style={{ flex: 1 }}>Enter your location to see easy BBMP dump spots within 1 km on a live map.</p>
                    <button type="button" className="db-disposal-btn" style={{ width: "100%", display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 6 }} onClick={() => navigate("/nearby-bbmp-dump")}>
                      Find &lt; 1 km <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {view === "vehicles" && (
            <>
              <div className="db-section-head">
                <div>
                  <div className="db-eyebrow">LIVE FLEET TRACKING</div>
                  <h2 className="db-page-title">Nearby Collection Vehicles</h2>
                  <p className="db-page-sub">Track active Bengaluru waste collection trucks, ETAs, and upcoming stops.</p>
                </div>
              </div>
              <section className="db-analytics-grid">
                <div className="db-map-card">
                  <div className="db-map-header-inline">
                    <div><h3>Live Vehicle Map</h3><p>Click a marker or row to inspect</p></div>
                  </div>
                  <div className="db-leaflet-wrap" style={{ minHeight: 380 }}>
                    <MapContainer center={[selectedVehicle.lat, selectedVehicle.lng]} zoom={12} scrollWheelZoom={false} className="db-leaflet-map">
                      <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      {VEHICLES.map((v) => (
                        <CircleMarker key={v.id} center={[v.lat, v.lng]} radius={v.id === selectedVehicle.id ? 12 : 9} pathOptions={{ color: "#fff", weight: 2, fillColor: markerColor(v.load), fillOpacity: 0.92 }} eventHandlers={{ click: () => setSelectedVehicleId(v.id) }}>
                          <Popup><strong>{v.id}</strong> ({v.driver})<br />Next: {v.nextStop}<br />ETA: {v.eta} · Load: {v.load}%</Popup>
                        </CircleMarker>
                      ))}
                    </MapContainer>
                  </div>
                </div>
                <div className="db-side-stack">
                  <div className="db-card">
                    <div className="db-table-head">
                      <div><h3>{selectedVehicle.id} Details</h3><p>{selectedVehicle.route}</p></div>
                      <span className="db-live-pill">{selectedVehicle.status}</span>
                    </div>
                    <div style={{ display: "grid", gap: 8, fontSize: 12.5 }}>
                      <div><MapPin size={14} color="#159a63" /> Next Stop: <strong>{selectedVehicle.nextStop}</strong></div>
                      <div><Clock size={14} color="#159a63" /> ETA: <strong>{selectedVehicle.eta}</strong></div>
                      <div><Navigation size={14} color="#159a63" /> Driver: <strong>{selectedVehicle.driver}</strong></div>
                    </div>
                    <div className="db-progress-row">
                      <div className="db-progress-track"><div className="db-progress-fill" style={{ width: `${selectedVehicle.load}%`, background: markerColor(selectedVehicle.load) }} /></div>
                      <span className="db-progress-pct">{selectedVehicle.load}% Full</span>
                    </div>
                  </div>
                  <div className="db-card">
                    <h3 style={{ margin: "0 0 10px", fontSize: 14 }}>All Active Vehicles</h3>
                    <table className="db-table">
                      <thead><tr><th>Vehicle</th><th>Next Stop</th><th>ETA</th><th>Load</th></tr></thead>
                      <tbody>
                        {VEHICLES.map((v) => (
                          <tr key={v.id} className="db-row-clickable" onClick={() => setSelectedVehicleId(v.id)} style={{ background: v.id === selectedVehicle.id ? "#f0fdf4" : undefined }}>
                            <td><strong>{v.id}</strong></td><td>{v.nextStop}</td><td>{v.eta}</td><td>{v.load}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            </>
          )}

          {view === "dwcc" && (
            <>
              <div className="db-section-head">
                <div>
                  <div className="db-eyebrow">BENGALURU DWCC NETWORK</div>
                  <h2 className="db-page-title">Find Drop-Off Centers (DWCC)</h2>
                  <p className="db-page-sub">Locate nearby Dry Waste Collection Centres and recycling hubs.</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {DWCC_FILTERS.map((f) => (
                  <button key={f} type="button" onClick={() => setDwccFilter(f)} className="db-view-all" style={{ background: dwccFilter === f ? "#159a63" : "#fff", color: dwccFilter === f ? "#fff" : "#334155", borderColor: dwccFilter === f ? "#159a63" : "#cbd5e1" }}>
                    {f}
                  </button>
                ))}
              </div>
              <section className="db-analytics-grid">
                <div className="db-map-card">
                  <div className="db-map-header-inline"><div><h3>DWCC Locations Map</h3><p>Click a pin for details</p></div></div>
                  <div className="db-leaflet-wrap" style={{ minHeight: 380 }}>
                    <MapContainer center={[selectedCenter.lat, selectedCenter.lng]} zoom={12} scrollWheelZoom={false} className="db-leaflet-map">
                      <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      {filteredCenters.map((c) => (
                        <CircleMarker key={c.id} center={[c.lat, c.lng]} radius={c.id === selectedCenter.id ? 12 : 9} pathOptions={{ color: "#fff", weight: 2, fillColor: c.id === selectedCenter.id ? "#0b6e45" : "#159a63", fillOpacity: 0.92 }} eventHandlers={{ click: () => setSelectedCenterId(c.id) }}>
                          <Popup><strong>{c.name}</strong><br />{c.accepted}<br />{c.hours}</Popup>
                        </CircleMarker>
                      ))}
                    </MapContainer>
                  </div>
                </div>
                <div className="db-side-stack">
                  {filteredCenters.map((c) => (
                    <div key={c.id} className="db-card" onClick={() => setSelectedCenterId(c.id)} style={{ cursor: "pointer", borderColor: c.id === selectedCenter.id ? "#159a63" : "#e2e8f0", background: c.id === selectedCenter.id ? "#f0fdf4" : "#fff", display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                        <strong style={{ fontSize: 13.5 }}>{c.name}</strong>
                        <span className="db-tag is-green">{c.category}</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: "#64748b" }}><MapPin size={12} /> {c.area} · {c.distance}</div>
                      <div style={{ fontSize: 11.5, color: "#475569" }}><Recycle size={12} /> {c.accepted}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                        <span style={{ fontSize: 11, color: "#64748b" }}><Clock size={12} /> {c.hours}</span>
                        <button type="button" className="db-disposal-btn" style={{ padding: "5px 10px", fontSize: 11.5 }} onClick={(e) => { e.stopPropagation(); window.open(`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`, "_blank", "noopener,noreferrer"); }}>
                          Directions
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {view === "pickup" && (
            <>
              <div className="db-section-head">
                <div>
                  <div className="db-eyebrow">MUNICIPAL BULK COLLECTION</div>
                  <h2 className="db-page-title">Schedule Bulk Pickup</h2>
                  <p className="db-page-sub">Book doorstep collection and pay the municipal fee securely.</p>
                </div>
              </div>
              {receipt ? (
                <section className="db-card" style={{ maxWidth: 620 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#15803d", marginBottom: 12 }}>
                    <CheckCircle2 size={24} />
                    <div>
                      <h3 style={{ margin: 0, fontSize: 16 }}>Pickup Confirmed &amp; Paid</h3>
                      <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>Reference ID: <strong>{receipt.refId}</strong></p>
                    </div>
                  </div>
                  <table className="db-table">
                    <tbody>
                      <tr><td>Address</td><td><strong>{receipt.address}</strong></td></tr>
                      <tr><td>Waste Category</td><td><strong>{receipt.category}</strong></td></tr>
                      <tr><td>Date &amp; Slot</td><td><strong>{receipt.date} · {receipt.slot}</strong></td></tr>
                      <tr><td>Payment Method</td><td><strong>{receipt.paymentMethod}</strong></td></tr>
                      <tr><td>Total Paid</td><td><strong style={{ color: "#15803d", fontSize: 15 }}>₹{receipt.total}</strong></td></tr>
                    </tbody>
                  </table>
                  <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                    <button type="button" className="db-disposal-btn" onClick={() => window.print()}>Print Receipt</button>
                    <button type="button" className="db-view-all" onClick={() => setReceipt(null)}>Book Another</button>
                  </div>
                </section>
              ) : (
                <form onSubmit={handleConfirmPickup} className="db-analytics-grid">
                  <div className="db-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 4 }}>Doorstep Address</label>
                      <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} required style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: 8 }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 4 }}>Waste Category</label>
                      <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="db-select" style={{ width: "100%", padding: "8px 10px" }}>
                        {PICKUP_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label} — ₹{c.baseFee}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 4 }}>Preferred Date</label>
                      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: 8 }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 6 }}>Time Slot</label>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
                        {TIME_SLOTS.map((t) => (
                          <button key={t} type="button" onClick={() => setSlot(t)} className="db-view-all" style={{ background: slot === t ? "#f0fdf4" : "#fff", borderColor: slot === t ? "#159a63" : "#cbd5e1" }}>{t}</button>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      <button type="button" onClick={() => setPaymentMethod("upi")} className="db-view-all" style={{ flex: 1, display: "inline-flex", justifyContent: "center", gap: 6, background: paymentMethod === "upi" ? "#f0fdf4" : "#fff", borderColor: paymentMethod === "upi" ? "#159a63" : "#cbd5e1" }}><QrCode size={14} /> UPI / QR</button>
                      <button type="button" onClick={() => setPaymentMethod("card")} className="db-view-all" style={{ flex: 1, display: "inline-flex", justifyContent: "center", gap: 6, background: paymentMethod === "card" ? "#f0fdf4" : "#fff", borderColor: paymentMethod === "card" ? "#159a63" : "#cbd5e1" }}><CreditCard size={14} /> Card</button>
                    </div>
                  </div>
                  <div className="db-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
                    <div>
                      <h3 style={{ margin: "0 0 12px", fontSize: 15 }}>Fee Breakdown</h3>
                      <table className="db-table">
                        <tbody>
                          <tr><td>{category.label}</td><td style={{ textAlign: "right" }}>₹{category.baseFee}</td></tr>
                          <tr><td>Fuel / Convenience Surcharge</td><td style={{ textAlign: "right" }}>₹{SURCHARGE}</td></tr>
                          <tr><td>Swachh Bharat Cess / GST (18%)</td><td style={{ textAlign: "right" }}>₹{gst}</td></tr>
                          <tr><td><strong>Total Payable</strong></td><td style={{ textAlign: "right" }}><strong style={{ fontSize: 16, color: "#15803d" }}>₹{total}</strong></td></tr>
                        </tbody>
                      </table>
                    </div>
                    <button type="submit" className="db-disposal-btn" style={{ width: "100%", padding: "11px" }}>Pay ₹{total} &amp; Confirm Pickup</button>
                  </div>
                </form>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
