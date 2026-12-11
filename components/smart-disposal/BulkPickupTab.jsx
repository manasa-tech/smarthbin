import React, { useState } from "react";
import { Recycle } from "lucide-react";

export default function BulkPickupTab({ reports }) {
  const [item, setItem] = useState("E-Waste / Old Appliances");
  const [date, setDate] = useState("");
  const [address, setAddress] = useState("");
  const [confirmed, setConfirmed] = useState("");

  const handleBook = (e) => {
    e.preventDefault();
    if (!date || !address.trim()) return;
    setConfirmed(
      `Scheduled ${item} pickup on ${date} at ${address}. Vehicle ID: KA-05-SB-709.`
    );
    setAddress("");
  };

  return (
    <section className="sd-two-col">
      <form onSubmit={handleBook} className="sd-panel">
        <h3 className="sd-panel-title">Schedule Doorstep Bulk / E-Waste Pickup</h3>
        <p className="sd-panel-sub">
          Book a dedicated mini-truck slot for large appliances, furniture, or bulk garden waste.
        </p>

        <label className="sd-label">
          Waste Category
          <select value={item} onChange={(e) => setItem(e.target.value)} className="sd-input">
            <option>E-Waste / Old Appliances</option>
            <option>Bulky Furniture / Mattresses</option>
            <option>Bulk Garden &amp; Tree Trimmings</option>
            <option>Construction &amp; Renovation Debris</option>
          </select>
        </label>

        <label className="sd-label">
          Preferred Pickup Date *
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="sd-input"
          />
        </label>

        <label className="sd-label">
          Pickup Address *
          <input
            type="text"
            required
            placeholder="House/Flat No, Street, Ward, Bengaluru"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="sd-input"
          />
        </label>

        {confirmed && <div className="sd-success-banner">{confirmed}</div>}

        <button
          type="submit"
          className="sd-primary-btn"
          style={{ width: "100%", justifyContent: "center" }}
        >
          <Recycle size={16} />
          Confirm Bulk Pickup Slot
        </button>
      </form>

      <div className="sd-panel">
        <h3 className="sd-panel-title">Live Citizen Complaint Tracker</h3>
        <p className="sd-panel-sub">Real-time status of reported roadside issues</p>

        <div className="sd-ticket-list">
          {reports.length > 0 ? (
            reports.slice(0, 6).map((r, i) => (
              <div key={r.id ?? i} className="sd-ticket-item">
                <div>
                  <strong>
                    #{r.id ?? i + 101} • {r.location ?? "Bengaluru"}
                  </strong>
                  <p>{r.issue ?? r.description ?? "Roadside waste clearance"}</p>
                </div>
                <span className="sd-badge sd-badge--amber">{r.status ?? "Open"}</span>
              </div>
            ))
          ) : (
            <p className="sd-empty">
              No active complaints yet. Submit a report in the previous tab to track it live.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}