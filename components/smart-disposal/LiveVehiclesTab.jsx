import React, { useState } from "react";
import { Bell } from "lucide-react";

const COLLECTION_VEHICLES = [
  {
    id: "KA-01-SB-402",
    ward: "Ward 82 • Indiranagar / Domlur",
    stream: "Wet & Dry Segregated Auto-Tipper",
    etaMins: 9,
    stopsAway: 3,
    driver: "Ramesh K.",
  },
  {
    id: "KA-03-SB-118",
    ward: "Ward 151 • Koramangala",
    stream: "Compact Dry Recyclables Van",
    etaMins: 18,
    stopsAway: 6,
    driver: "Suresh M.",
  },
  {
    id: "KA-05-SB-709",
    ward: "Ward 110 • MG Road / Central",
    stream: "E-Waste & Bulk Pickup Mini-Truck",
    etaMins: 32,
    stopsAway: 8,
    driver: "Prakash R.",
  },
];

export default function LiveVehiclesTab() {
  const [notified, setNotified] = useState({});

  return (
    <section className="sd-section">
      <div className="sd-grid">
        {COLLECTION_VEHICLES.map((v) => {
          const isActive = Boolean(notified[v.id]);
          return (
            <article key={v.id} className="sd-card">
              <div className="sd-card-top">
                <span className="sd-badge sd-badge--blue">{v.id}</span>
                <span className="sd-eta-pill">Arriving in {v.etaMins} mins</span>
              </div>

              <h3 className="sd-card-title">{v.ward}</h3>
              <p className="sd-card-addr">{v.stream}</p>

              <div className="sd-card-meta">
                <span>Driver: {v.driver}</span>
                <span>{v.stopsAway} stops away</span>
              </div>

              <button
                type="button"
                onClick={() => setNotified((prev) => ({ ...prev, [v.id]: !prev[v.id] }))}
                className={isActive ? "sd-outline-btn" : "sd-primary-btn"}
                style={{ width: "100%", justifyContent: "center", marginTop: "12px" }}
              >
                <Bell size={15} />
                {isActive
                  ? "Alert Active (5 mins before arrival)"
                  : "Notify Me Before Arrival"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}