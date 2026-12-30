import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import { ArrowLeft, MapPin, Clock, Navigation, Recycle } from "lucide-react";
import "leaflet/dist/leaflet.css";
import "../style/dashboard.css";

const CENTERS = [
  {
    id: "DWCC-01",
    name: "Indiranagar Dry Waste Collection Centre",
    area: "Indiranagar 100ft Rd",
    category: "Dry / Recyclable",
    accepted: "Paper, Cardboard, Plastic, Glass",
    distance: "1.4 km",
    hours: "Open till 6:00 PM",
    lat: 12.9784,
    lng: 77.6408,
  },
  {
    id: "DWCC-02",
    name: "Koramangala 4th Block Transfer Hub",
    area: "Koramangala 4th Block",
    category: "Mixed / Bulk",
    accepted: "Furniture, Metal, Bulk Dry Waste",
    distance: "2.8 km",
    hours: "Open till 7:00 PM",
    lat: 12.9352,
    lng: 77.6245,
  },
  {
    id: "DWCC-03",
    name: "MG Road E-Waste & Recycling Booth",
    area: "Central Bengaluru",
    category: "E-Waste",
    accepted: "Phones, Batteries, Chargers, Appliances",
    distance: "1.9 km",
    hours: "Open till 5:00 PM",
    lat: 12.9756,
    lng: 77.6066,
  },
  {
    id: "DWCC-04",
    name: "Jayanagar 4th Block DWCC",
    area: "Jayanagar",
    category: "Dry / Recyclable",
    accepted: "Paper, PET Bottles, Tin, Textiles",
    distance: "3.2 km",
    hours: "Open till 6:30 PM",
    lat: 12.925,
    lng: 77.5938,
  },
];

const FILTERS = ["All", "Dry / Recyclable", "E-Waste", "Mixed / Bulk"];

export default function DropOffCenters() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(CENTERS[0].id);

  const filtered = useMemo(
    () => (filter === "All" ? CENTERS : CENTERS.filter((c) => c.category === filter)),
    [filter]
  );

  const selected = filtered.find((c) => c.id === selectedId) || filtered[0] || CENTERS[0];

  const openDirections = (center) => {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}`,
      "_blank",
      "noopener,noreferrer"
    );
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
            <strong style={{ fontSize: 14 }}>Find Drop-Off Centers (DWCC)</strong>
          </div>

          <div className="db-topbar-right">
            <div className="db-live-pill">
              <span className="db-dot" />
              {filtered.length} Open Hubs
            </div>
          </div>
        </header>

        <main className="db-content">
          <div className="db-section-head">
            <div>
              <div className="db-eyebrow">BENGALURU DWCC NETWORK</div>
              <h2 className="db-page-title">Find Drop-Off Centers</h2>
              <p className="db-page-sub">
                Locate nearby Dry Waste Collection Centres (DWCC), e-waste booths, and recycling hubs.
              </p>
            </div>
          </div>

          {/* Filter Chips */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className="db-view-all"
                style={{
                  background: filter === f ? "#159a63" : "#ffffff",
                  color: filter === f ? "#ffffff" : "#334155",
                  borderColor: filter === f ? "#159a63" : "#cbd5e1",
                }}
              >
                {f}
              </button>
            ))}
          </div>

          <section className="db-analytics-grid">
            {/* Map */}
            <div className="db-map-card">
              <div className="db-map-header-inline">
                <div>
                  <h3>DWCC Locations Map</h3>
                  <p>Click a pin to view accepted materials and directions</p>
                </div>
              </div>

              <div className="db-leaflet-wrap" style={{ minHeight: 380 }}>
                <MapContainer
                  center={[selected.lat, selected.lng]}
                  zoom={12}
                  scrollWheelZoom={false}
                  className="db-leaflet-map"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {filtered.map((c) => (
                    <CircleMarker
                      key={c.id}
                      center={[c.lat, c.lng]}
                      radius={c.id === selected.id ? 12 : 9}
                      pathOptions={{
                        color: "#ffffff",
                        weight: 2,
                        fillColor: c.id === selected.id ? "#0b6e45" : "#159a63",
                        fillOpacity: 0.92,
                      }}
                      eventHandlers={{ click: () => setSelectedId(c.id) }}
                    >
                      <Popup>
                        <strong>{c.name}</strong>
                        <br />
                        {c.accepted}
                        <br />
                        {c.hours}
                      </Popup>
                    </CircleMarker>
                  ))}
                </MapContainer>
              </div>
            </div>

            {/* Hub Cards */}
            <div className="db-side-stack">
              {filtered.map((c) => {
                const isSelected = c.id === selected.id;
                return (
                  <div
                    key={c.id}
                    className="db-card"
                    onClick={() => setSelectedId(c.id)}
                    style={{
                      cursor: "pointer",
                      borderColor: isSelected ? "#159a63" : "#e2e8f0",
                      background: isSelected ? "#f0fdf4" : "#ffffff",
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                      <div>
                        <strong style={{ fontSize: 13.5 }}>{c.name}</strong>
                        <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 2 }}>
                          <MapPin size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
                          {c.area} · {c.distance}
                        </div>
                      </div>
                      <span className="db-tag is-green">{c.category}</span>
                    </div>

                    <div style={{ fontSize: 11.5, color: "#475569" }}>
                      <Recycle size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
                      {c.accepted}
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                      <span style={{ fontSize: 11, color: "#64748b" }}>
                        <Clock size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
                        {c.hours}
                      </span>
                      <button
                        type="button"
                        className="db-disposal-btn"
                        style={{ padding: "6px 11px", fontSize: 11.5, display: "inline-flex", alignItems: "center", gap: 5 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          openDirections(c);
                        }}
                      >
                        <Navigation size={12} /> Directions
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
