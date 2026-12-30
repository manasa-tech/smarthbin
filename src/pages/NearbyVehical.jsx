import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import {
  Truck,
  ArrowLeft,
  Clock,
  MapPin,
  Navigation,
  RefreshCw,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import "../style/dashboard.css";

const BENGALURU_CENTER = [12.9716, 77.5946];

const VEHICLES = [
  {
    id: "VEH-104",
    driver: "Ramesh K.",
    route: "Indiranagar 100ft Rd -> HAL",
    nextStop: "CMH Road Metro",
    eta: "12 mins",
    load: 62,
    status: "En Route",
    lat: 12.9784,
    lng: 77.6408,
  },
  {
    id: "VEH-112",
    driver: "Suresh M.",
    route: "Koramangala 4th -> 6th Block",
    nextStop: "Sony World Signal",
    eta: "18 mins",
    load: 45,
    status: "Collecting",
    lat: 12.9352,
    lng: 77.6245,
  },
  {
    id: "VEH-119",
    driver: "Mahesh P.",
    route: "Jayanagar 4th -> Basavanagudi",
    nextStop: "Cool Joint Circle",
    eta: "24 mins",
    load: 78,
    status: "Nearly Full",
    lat: 12.925,
    lng: 77.5938,
  },
  {
    id: "VEH-126",
    driver: "Kiran S.",
    route: "MG Road -> Shivajinagar",
    nextStop: "Trinity Circle",
    eta: "9 mins",
    load: 30,
    status: "En Route",
    lat: 12.9756,
    lng: 77.6066,
  },
];

export default function NearbyVehical() {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState(VEHICLES[0].id);
  const selected = VEHICLES.find((v) => v.id === selectedId) || VEHICLES[0];

  const markerColor = (load) => {
    if (load >= 75) return "#ef4444";
    if (load >= 55) return "#f59e0b";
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
            <strong style={{ fontSize: 14 }}>Nearby Collection Vehicles</strong>
          </div>

          <div className="db-topbar-right">
            <div className="db-live-pill">
              <span className="db-dot" />
              {VEHICLES.length} Active Trucks
            </div>
            <button
              type="button"
              className="db-refresh-btn"
              onClick={() => window.location.reload()}
            >
              <RefreshCw size={13} /> Refresh
            </button>
          </div>
        </header>

        <main className="db-content">
          <div className="db-section-head">
            <div>
              <div className="db-eyebrow">LIVE FLEET TRACKING</div>
              <h2 className="db-page-title">Nearby Collection Vehicles</h2>
              <p className="db-page-sub">
                Track active Bengaluru waste collection trucks, ETAs, and upcoming stops.
              </p>
            </div>
          </div>

          <section className="db-analytics-grid">
            <div className="db-map-card">
              <div className="db-map-header-inline">
                <div>
                  <h3>Live Vehicle Map</h3>
                  <p>Click a marker or row to inspect the truck route</p>
                </div>
                <div className="db-map-legend-inline">
                  <span><i style={{ background: "#159a63" }} /> Light Load</span>
                  <span><i style={{ background: "#f59e0b" }} /> Medium</span>
                  <span><i style={{ background: "#ef4444" }} /> Nearly Full</span>
                </div>
              </div>

              <div className="db-leaflet-wrap" style={{ minHeight: 380 }}>
                <MapContainer
                  center={[selected.lat, selected.lng] || BENGALURU_CENTER}
                  zoom={12}
                  scrollWheelZoom={false}
                  className="db-leaflet-map"
                >
                  <TileLayer
                    attribution="&copy; OpenStreetMap"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {VEHICLES.map((v) => (
                    <CircleMarker
                      key={v.id}
                      center={[v.lat, v.lng]}
                      radius={v.id === selected.id ? 12 : 9}
                      pathOptions={{
                        color: "#ffffff",
                        weight: 2,
                        fillColor: markerColor(v.load),
                        fillOpacity: 0.92,
                      }}
                      eventHandlers={{
                        click: () => setSelectedId(v.id),
                      }}
                    >
                      <Popup>
                        <strong>{v.id}</strong> ({v.driver})
                        <br />
                        Next Stop: {v.nextStop}
                        <br />
                        ETA: <strong>{v.eta}</strong> · Load: {v.load}%
                      </Popup>
                    </CircleMarker>
                  ))}
                </MapContainer>
              </div>

              <div className="db-map-footer">
                <span>
                  <Truck size={13} style={{ verticalAlign: "middle", marginRight: 6 }} />
                  Selected: <strong>{selected.id}</strong> — Next stop: {selected.nextStop} ({selected.eta})
                </span>
              </div>
            </div>

            <div className="db-side-stack">
              <div className="db-card">
                <div className="db-table-head">
                  <div>
                    <h3>{selected.id} Details</h3>
                    <p>{selected.route}</p>
                  </div>
                  <span className="db-live-pill">{selected.status}</span>
                </div>

                <div style={{ display: "grid", gap: 10, fontSize: 12.5 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <MapPin size={15} color="#159a63" />
                    <span>Next Stop: <strong>{selected.nextStop}</strong></span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Clock size={15} color="#159a63" />
                    <span>Estimated Arrival: <strong>{selected.eta}</strong></span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Navigation size={15} color="#159a63" />
                    <span>Driver: <strong>{selected.driver}</strong></span>
                  </div>
                </div>

                <div className="db-progress-row" style={{ marginBottom: 4 }}>
                  <div className="db-progress-track">
                    <div
                      className="db-progress-fill"
                      style={{
                        width: `${selected.load}%`,
                        background: markerColor(selected.load),
                      }}
                    />
                  </div>
                  <span className="db-progress-pct">{selected.load}% Full</span>
                </div>
              </div>

              <div className="db-card">
                <h3 style={{ margin: "0 0 10px", fontSize: 14 }}>All Active Vehicles</h3>
                <table className="db-table">
                  <thead>
                    <tr>
                      <th>Vehicle</th>
                      <th>Next Stop</th>
                      <th>ETA</th>
                      <th>Load</th>
                    </tr>
                  </thead>
                  <tbody>
                    {VEHICLES.map((v) => (
                      <tr
                        key={v.id}
                        className="db-row-clickable"
                        onClick={() => setSelectedId(v.id)}
                        style={{
                          background: v.id === selected.id ? "#f0fdf4" : undefined,
                        }}
                      >
                        <td><strong>{v.id}</strong></td>
                        <td>{v.nextStop}</td>
                        <td>{v.eta}</td>
                        <td>{v.load}%</td>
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
