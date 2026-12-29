import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Truck,
  Camera,
  MapPin,
  CalendarClock,
  ArrowRight,
  Recycle,
  ShieldCheck,
  ClipboardList,
} from "lucide-react";
import "../style/dashboard.css";

const DROP_OFF_CENTERS = [
  { id: "DWCC-01", name: "Indiranagar Dry Waste Collection Center", area: "Indiranagar", type: "Dry / Recyclable", distance: "1.4 km", status: "Open till 6 PM" },
  { id: "DWCC-02", name: "Koramangala 4th Block Transfer Hub", area: "Koramangala", type: "Mixed / Bulk", distance: "2.8 km", status: "Open till 7 PM" },
  { id: "DWCC-03", name: "Cubbon Park / MG Road E-Waste Drop", area: "Central Bengaluru", type: "E-Waste & Plastic", distance: "1.9 km", status: "Open till 5 PM" },
];

const PICKUP_SLOTS = [
  { id: "VEH-104", route: "Indiranagar 100ft Rd -> HAL", eta: "18 mins", load: "62%" },
  { id: "VEH-112", route: "Koramangala 4th -> 6th Block", eta: "24 mins", load: "45%" },
  { id: "VEH-119", route: "Jayanagar 4th -> Basavanagudi", eta: "31 mins", load: "78%" },
];

export default function NearestDisposal() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [activeTab, setActiveTab] = useState("centers");
  const [pickupDate, setPickupDate] = useState("2026-12-30");
  const [wasteType, setWasteType] = useState("Bulk / Furniture");
  const [address, setAddress] = useState(
    state?.selectedBin?.location || "Indiranagar, Bengaluru"
  );
  const [bookingMsg, setBookingMsg] = useState("");

  const handleBookPickup = (e) => {
    e.preventDefault();
    setBookingMsg(`Pickup scheduled for ${wasteType} on ${pickupDate} at ${address}.`);
  };

  return (
    <div className="db-shell">
      <div className="db-main">
        <header className="db-topbar">
          <div className="db-search-box">
            <span>🔍</span>
            <input type="text" placeholder="Search SmartBin, bins, routes..." />
            <kbd className="db-kbd">Ctrl+K</kbd>
          </div>

          <div className="db-topbar-right">
            <div className="db-live-pill">
              <span className="db-dot" />
              28 Bins Live
            </div>
            <button
              type="button"
              className="db-refresh-btn"
              onClick={() => navigate("/dashboard")}
            >
              ← Dashboard
            </button>
          </div>
        </header>

        <main className="db-content">
          <div className="db-section-head">
            <div>
              <div className="db-eyebrow">♻ SMARTBIN CIVIC CONNECT</div>
              <h2 className="db-page-title">Smart Disposal &amp; Cleaning</h2>
              <p className="db-page-sub">
                Dispose waste easily. Report roadside waste. Keep your city clean.
              </p>
            </div>
            <span className="db-view-all" style={{ cursor: "default" }}>
              <MapPin size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
              Bengaluru, India
            </span>
          </div>

          <section
            style={{
              background: "linear-gradient(135deg, #0b6e45 0%, #159a63 100%)",
              color: "#fff",
              borderRadius: "16px",
              padding: "28px 32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "20px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <span
                style={{
                  display: "inline-block",
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  background: "rgba(255,255,255,0.16)",
                  padding: "4px 10px",
                  borderRadius: "999px",
                  marginBottom: "10px",
                }}
              >
                CLEANER CITY INITIATIVE
              </span>
              <h1 style={{ margin: 0, fontSize: "28px", lineHeight: 1.2 }}>
                Cleaner Streets.
                <br />
                Stronger Communities.
              </h1>
              <p style={{ margin: "10px 0 0", fontSize: "13px", opacity: 0.9 }}>
                Find collection vehicles, drop-off centers, and book bulk waste pickups in one place.
              </p>
            </div>
            <div style={{ textAlign: "center", opacity: 0.95 }}>
              <Truck size={64} strokeWidth={1.6} />
              <div style={{ marginTop: 4 }}>
                <Recycle size={26} />
              </div>
            </div>
          </section>

          <section className="db-kpi-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
            <div className="db-kpi-card">
              <div className="db-kpi-icon is-green"><Truck size={18} /></div>
              <div>
                <div className="db-kpi-value">12</div>
                <div className="db-kpi-sub">Active vehicles nearby</div>
              </div>
            </div>
            <div className="db-kpi-card">
              <div className="db-kpi-icon is-mint"><MapPin size={18} /></div>
              <div>
                <div className="db-kpi-value">{DROP_OFF_CENTERS.length}</div>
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
            <h3 style={{ margin: "6px 0 2px", fontSize: "17px" }}>What would you like to do?</h3>
            <p className="db-page-sub" style={{ marginBottom: "14px" }}>Select a service below.</p>

            <div className="db-kpi-grid">
              <div className="db-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div className="db-kpi-icon is-green"><Truck size={20} /></div>
                <h4 style={{ margin: 0, fontSize: "15px" }}>Nearby Collection Vehicles</h4>
                <p className="db-page-sub" style={{ flex: 1 }}>
                  Find collection vehicles and their upcoming stops.
                </p>
                <button
                  type="button"
                  className="db-disposal-btn"
                  style={{ width: "100%", display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 6 }}
                  onClick={() => setActiveTab("vehicles")}
                >
                  Find Vehicles <ArrowRight size={14} />
                </button>
              </div>

              <div className="db-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div className="db-kpi-icon is-green"><Camera size={20} /></div>
                <h4 style={{ margin: 0, fontSize: "15px" }}>Report Roadside Waste</h4>
                <p className="db-page-sub" style={{ flex: 1 }}>
                  Upload a photo and report garbage on roads.
                </p>
                <button
                  type="button"
                  className="db-disposal-btn"
                  style={{ width: "100%", display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 6 }}
                  onClick={() => navigate("/citizen-reports")}
                >
                  Report Now <ArrowRight size={14} />
                </button>
              </div>

              <div className="db-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div className="db-kpi-icon is-green"><MapPin size={20} /></div>
                <h4 style={{ margin: 0, fontSize: "15px" }}>Find Drop-Off Centers</h4>
                <p className="db-page-sub" style={{ flex: 1 }}>
                  Locate DWCC, recycling, and e-waste drop-off points.
                </p>
                <button
                  type="button"
                  className="db-disposal-btn"
                  style={{ width: "100%", display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 6 }}
                  onClick={() => setActiveTab("centers")}
                >
                  View Centers <ArrowRight size={14} />
                </button>
              </div>

              <div className="db-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div className="db-kpi-icon is-green"><CalendarClock size={20} /></div>
                <h4 style={{ margin: 0, fontSize: "15px" }}>Schedule Bulk Pickup</h4>
                <p className="db-page-sub" style={{ flex: 1 }}>
                  Book doorstep pickup for furniture, garden, or e-waste.
                </p>
                <button
                  type="button"
                  className="db-disposal-btn"
                  style={{ width: "100%", display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 6 }}
                  onClick={() => setActiveTab("pickup")}
                >
                  Book Pickup <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>

          <section className="db-card">
            {activeTab === "vehicles" && (
              <>
                <div className="db-table-head">
                  <div>
                    <h3><Truck size={15} style={{ verticalAlign: "middle", marginRight: 6 }} />Nearby Collection Vehicles</h3>
                    <p>Live Bengaluru demo vehicle ETA and current route</p>
                  </div>
                </div>
                <table className="db-table">
                  <thead>
                    <tr>
                      <th>Vehicle</th>
                      <th>Active Route</th>
                      <th>ETA</th>
                      <th>Current Load</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PICKUP_SLOTS.map((v) => (
                      <tr key={v.id}>
                        <td><strong>{v.id}</strong></td>
                        <td>{v.route}</td>
                        <td>{v.eta}</td>
                        <td>{v.load}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {activeTab === "centers" && (
              <>
                <div className="db-table-head">
                  <div>
                    <h3><MapPin size={15} style={{ verticalAlign: "middle", marginRight: 6 }} />Nearby Drop-Off &amp; Recycling Centers</h3>
                    <p>Bengaluru DWCC and e-waste collection hubs</p>
                  </div>
                </div>
                <table className="db-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Facility</th>
                      <th>Accepted Waste</th>
                      <th>Distance</th>
                      <th>Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DROP_OFF_CENTERS.map((pt) => (
                      <tr key={pt.id}>
                        <td><strong>{pt.id}</strong></td>
                        <td>{pt.name}</td>
                        <td>{pt.type}</td>
                        <td>{pt.distance}</td>
                        <td>{pt.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {activeTab === "pickup" && (
              <>
                <div className="db-table-head">
                  <div>
                    <h3><ClipboardList size={15} style={{ verticalAlign: "middle", marginRight: 6 }} />Schedule Bulk Waste Pickup</h3>
                    <p>Request a collection vehicle at your doorstep</p>
                  </div>
                </div>
                <form
                  onSubmit={handleBookPickup}
                  style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", alignItems: "end" }}
                >
                  <div>
                    <label style={{ display: "block", fontSize: 11, color: "#64748b", marginBottom: 4 }}>Address / Area</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                      style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: 8 }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 11, color: "#64748b", marginBottom: 4 }}>Waste Type</label>
                    <select
                      value={wasteType}
                      onChange={(e) => setWasteType(e.target.value)}
                      className="db-select"
                      style={{ width: "100%", padding: "8px 10px" }}
                    >
                      <option>Bulk / Furniture</option>
                      <option>E-Waste</option>
                      <option>Garden / Green Waste</option>
                      <option>Construction Debris</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 11, color: "#64748b", marginBottom: 4 }}>Preferred Date</label>
                    <input
                      type="date"
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      required
                      style={{ width: "100%", padding: "7px 10px", border: "1px solid #cbd5e1", borderRadius: 8 }}
                    />
                  </div>
                  <button type="submit" className="db-disposal-btn" style={{ padding: "9px 16px" }}>
                    Confirm Pickup
                  </button>
                </form>
                {bookingMsg && (
                  <p style={{ margin: "12px 0 0", fontSize: 12.5, fontWeight: 600, color: "#15803d" }}>
                    ✓ {bookingMsg}
                  </p>
                )}
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
