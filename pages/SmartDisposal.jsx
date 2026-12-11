import React, { useCallback, useEffect, useState } from "react";
import { MapPin, Truck, Camera, Calendar, Sparkles, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import NearestDumpingTab from "../components/smart-disposal/NearestDumpingTab";
import LiveVehiclesTab from "../components/smart-disposal/LiveVehiclesTab";
import RoadsideReportTab from "../components/smart-disposal/RoadsideReportTab";
import BulkPickupTab from "../components/smart-disposal/BulkPickupTab";
import "../style/smart-disposal.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const DEFAULT_COORDS = { lat: 12.9716, lng: 77.5946 };

export default function SmartDisposal() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("nearest");
  const [userCoords, setUserCoords] = useState(DEFAULT_COORDS);
  const [gpsStatus, setGpsStatus] = useState("Using Bengaluru Central GPS");
  const [liveBins, setLiveBins] = useState([]);
  const [reports, setReports] = useState([]);

  const fetchLiveData = useCallback(async () => {
    try {
      const [binsRes, reportsRes] = await Promise.all([
        fetch(`${API}/api/bins`),
        fetch(`${API}/api/reports`),
      ]);
      if (binsRes.ok) {
        const bd = await binsRes.json();
        setLiveBins(Array.isArray(bd) ? bd : bd.bins ?? bd.data ?? []);
      }
      if (reportsRes.ok) {
        const rd = await reportsRes.json();
        setReports(Array.isArray(rd) ? rd : rd.reports ?? rd.data ?? []);
      }
    } catch {
      // Fallback centers remain usable offline
    }
  }, []);

  useEffect(() => {
    fetchLiveData();
  }, [fetchLiveData]);

  const detectMyLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus("Geolocation unavailable in browser");
      return;
    }
    setGpsStatus("Locating your GPS...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsStatus("Live Device GPS Active");
      },
      () => setGpsStatus("Permission denied — using Bengaluru Center")
    );
  };

  const handleReportSubmitted = async (fallbackTicket) => {
    if (fallbackTicket) {
      setReports((prev) => [
        { id: `RPT-${Date.now().toString().slice(-4)}`, ...fallbackTicket },
        ...prev,
      ]);
    } else {
      await fetchLiveData();
    }
  };

  return (
    <div className="sd-page">
      <div className="sd-container">
        <div className="sd-topbar">
          <button type="button" onClick={() => navigate("/")} className="sd-back-btn">
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>

          <div className="sd-gps-pill">
            <MapPin size={14} />
            <span>{gpsStatus}</span>
            <button type="button" onClick={detectMyLocation} className="sd-gps-btn">
              Use My GPS
            </button>
          </div>
        </div>

        <header className="sd-header">
          <div>
            <span className="sd-eyebrow">CITIZEN &amp; FIELD OPERATIONS</span>
            <h1 className="sd-title">Smart Disposal &amp; Cleaning Hub</h1>
            <p className="sd-subtitle">
              Locate nearest authorized dumping &amp; DWCC drop-off centers, track ward collection vehicles, and report roadside blackspots with AI.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/classifier")}
            className="sd-primary-btn"
          >
            <Sparkles size={16} />
            Scan Waste First with AI
          </button>
        </header>

        <nav className="sd-tabs">
          <button
            type="button"
            className={`sd-tab ${activeTab === "nearest" ? "sd-tab--active" : ""}`}
            onClick={() => setActiveTab("nearest")}
          >
            <MapPin size={16} />
            Nearest Dumping &amp; Drop-Offs
          </button>
          <button
            type="button"
            className={`sd-tab ${activeTab === "vehicles" ? "sd-tab--active" : ""}`}
            onClick={() => setActiveTab("vehicles")}
          >
            <Truck size={16} />
            Live Collection Vehicles
          </button>
          <button
            type="button"
            className={`sd-tab ${activeTab === "report" ? "sd-tab--active" : ""}`}
            onClick={() => setActiveTab("report")}
          >
            <Camera size={16} />
            Report Roadside Waste
          </button>
          <button
            type="button"
            className={`sd-tab ${activeTab === "pickup" ? "sd-tab--active" : ""}`}
            onClick={() => setActiveTab("pickup")}
          >
            <Calendar size={16} />
            Bulk Pickup &amp; Complaints
          </button>
        </nav>

        {activeTab === "nearest" && (
          <NearestDumpingTab userCoords={userCoords} liveBins={liveBins} />
        )}
        {activeTab === "vehicles" && <LiveVehiclesTab />}
        {activeTab === "report" && (
          <RoadsideReportTab apiBase={API} onReportSubmitted={handleReportSubmitted} />
        )}
        {activeTab === "pickup" && <BulkPickupTab reports={reports} />}
      </div>
    </div>
  );
}