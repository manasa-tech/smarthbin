import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarClock, CreditCard, QrCode, CheckCircle2 } from "lucide-react";
import "../style/dashboard.css";

const CATEGORIES = [
  { id: "furniture", label: "Furniture / Mattresses", baseFee: 250 },
  { id: "ewaste", label: "E-Waste & Appliances", baseFee: 150 },
  { id: "garden", label: "Garden / Yard Waste", baseFee: 100 },
  { id: "debris", label: "Construction Debris", baseFee: 350 },
  { id: "mixed", label: "Mixed Bulk Waste", baseFee: 200 },
];

const TIME_SLOTS = ["8:00 AM - 10:00 AM", "10:00 AM - 12:00 PM", "2:00 PM - 4:00 PM", "4:00 PM - 6:00 PM"];
const SURCHARGE = 25;

export default function SchedulePickup() {
  const navigate = useNavigate();
  const [address, setAddress] = useState("Indiranagar 100ft Rd, Bengaluru");
  const [categoryId, setCategoryId] = useState(CATEGORIES[0].id);
  const [date, setDate] = useState("2026-12-30");
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [receipt, setReceipt] = useState(null);

  const category = CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[0];
  const subtotal = category.baseFee + SURCHARGE;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  const handleConfirm = (e) => {
    e.preventDefault();
    const refId = `SB-PK-${Math.floor(100000 + Math.random() * 900000)}`;
    setReceipt({
      refId,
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
            <strong style={{ fontSize: 14 }}>Schedule Bulk Pickup</strong>
          </div>
          <div className="db-topbar-right">
            <div className="db-live-pill">
              <span className="db-dot" />
              Doorstep Service
            </div>
          </div>
        </header>

        <main className="db-content">
          <div className="db-section-head">
            <div>
              <div className="db-eyebrow">MUNICIPAL BULK COLLECTION</div>
              <h2 className="db-page-title">Schedule Bulk Pickup</h2>
              <p className="db-page-sub">
                Book a dedicated pickup truck for bulky waste and pay the municipal fee securely.
              </p>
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
                <button type="button" className="db-disposal-btn" onClick={() => window.print()}>
                  Print Receipt
                </button>
                <button type="button" className="db-view-all" onClick={() => setReceipt(null)}>
                  Book Another Pickup
                </button>
              </div>
            </section>
          ) : (
            <form onSubmit={handleConfirm} className="db-analytics-grid">
              {/* Booking Form */}
              <div className="db-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <h3 style={{ margin: 0, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
                  <CalendarClock size={16} color="#159a63" /> Pickup Details
                </h3>

                <div>
                  <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 5 }}>
                    Doorstep Address / Area
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: 8, fontSize: 13 }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 5 }}>
                    Waste Category
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="db-select"
                    style={{ width: "100%", padding: "9px 12px", fontSize: 13 }}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label} — ₹{c.baseFee}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 5 }}>
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: 8, fontSize: 13 }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 6 }}>
                    Time Slot
                  </label>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                    {TIME_SLOTS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSlot(t)}
                        className="db-view-all"
                        style={{
                          padding: "8px 10px",
                          background: slot === t ? "#f0fdf4" : "#ffffff",
                          borderColor: slot === t ? "#159a63" : "#cbd5e1",
                          color: slot === t ? "#0b6e45" : "#334155",
                        }}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11.5, color: "#475569", marginBottom: 6 }}>
                    Payment Method
                  </label>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("upi")}
                      className="db-view-all"
                      style={{
                        flex: 1,
                        padding: "9px 12px",
                        display: "inline-flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 6,
                        background: paymentMethod === "upi" ? "#f0fdf4" : "#ffffff",
                        borderColor: paymentMethod === "upi" ? "#159a63" : "#cbd5e1",
                      }}
                    >
                      <QrCode size={14} /> UPI / QR Code
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("card")}
                      className="db-view-all"
                      style={{
                        flex: 1,
                        padding: "9px 12px",
                        display: "inline-flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 6,
                        background: paymentMethod === "card" ? "#f0fdf4" : "#ffffff",
                        borderColor: paymentMethod === "card" ? "#159a63" : "#cbd5e1",
                      }}
                    >
                      <CreditCard size={14} /> Credit / Debit Card
                    </button>
                  </div>
                </div>
              </div>

              {/* Fee Summary Card */}
              <div className="db-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
                <div>
                  <h3 style={{ margin: "0 0 12px", fontSize: 15 }}>Fee Breakdown</h3>
                  <table className="db-table">
                    <tbody>
                      <tr>
                        <td>{category.label}</td>
                        <td style={{ textAlign: "right" }}>₹{category.baseFee}</td>
                      </tr>
                      <tr>
                        <td>Fuel / Convenience Surcharge</td>
                        <td style={{ textAlign: "right" }}>₹{SURCHARGE}</td>
                      </tr>
                      <tr>
                        <td>Swachh Bharat Cess / GST (18%)</td>
                        <td style={{ textAlign: "right" }}>₹{gst}</td>
                      </tr>
                      <tr>
                        <td><strong>Total Payable</strong></td>
                        <td style={{ textAlign: "right" }}>
                          <strong style={{ fontSize: 16, color: "#15803d" }}>₹{total}</strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <button
                  type="submit"
                  className="db-disposal-btn"
                  style={{ width: "100%", padding: "11px 16px", fontSize: 13.5 }}
                >
                  Pay ₹{total} &amp; Confirm Pickup
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
