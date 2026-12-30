import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Circle, CircleMarker, Popup } from "react-leaflet";
import {
  ArrowLeft,
  MapPin,
  Crosshair,
  Navigation,
  CheckCircle2,
  Trash2,
  Clock,
  Search,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import "../style/dashboard.css";

const MAX_DISTANCE_KM = 1.0;

const WARD_PRESETS = [
  { label: "Indiranagar 100ft Rd", lat: 12.9784, lng: 77.6408 },
  { label: "Koramangala 4th Block", lat: 12.9352, lng: 77.6245 },
  { label: "Jayanagar 4th Block", lat: 12.925, lng: 77.5938 },
  { label: "MG Road / Trinity", lat: 12.9756, lng: 77.6066 },
];

const BBMP_DUMP_POINTS = [
  { id: "DUMP-IND-01", name: "BBMP Indiranagar 12th Main Easy Dump", ward: "Ward 80 - Hoysala Nagar", wasteAccepted: "Segregated Dry & Wet", hours: "6:00 AM - 9:00 PM", lat: 12.9798, lng: 77.6419 },
  { id: "DUMP-IND-02", name: "BBMP CMH Road Pocket Dump", ward: "Ward 80 - Hoysala Nagar", wasteAccepted: "Dry / Recyclable", hours: "6:30 AM - 8:30 PM", lat: 12.9812, lng: 77.6382 },
  { id: "DUMP-KOR-01", name: "BBMP Koramangala 4th Block Collection Point", ward: "Ward 151 - Koramangala", wasteAccepted: "Segregated Dry & Wet", hours: "6:00 AM - 9:00 PM", lat: 12.9364, lng: 77.6261 },
  { id: "DUMP-JAY-01", name: "BBMP Jayanagar 4th Block Transfer Bay", ward: "Ward 168 - Pattabhiram Nagar", wasteAccepted: "Dry & Bulk Drop", hours: "6:00 AM - 8:00 PM", lat: 12.9267, lng: 77.5951 },
  { id: "DUMP-MGR-01", name: "BBMP Trinity Circle Civic Dump", ward: "Ward 111 - Shanthala Nagar", wasteAccepted: "Dry / Recyclable", hours: "7:00 AM - 8:00 PM", lat: 12.9742, lng: 77.6145 },
];

function distanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function NearbyBbmpDump() {
  const navigate = useNavigate();
  const [locationQuery, setLocationQuery] = useState("Indiranagar 100ft Rd");
  const [userCoords, setUserCoords] = useState({ lat: 12.9784, lng: 77.6408 });
  const [selectedId, setSelectedId] = useState(null);
  const [dumpPass, setDumpPass] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");

  const nearbyPoints = useMemo(() => {
    return BBMP_DUMP_POINTS.map((pt) => ({
      ...pt,
      distKm: Number(distanceKm(userCoords.lat, userCoords.lng, pt.lat, pt.lng).toFixed(2)),
    }))
      .filter((pt) => pt.distKm <= MAX_DISTANCE_KM)
      .sort((a, b) => a.distKm - b.distKm);
  }, [userCoords]);

  const activePoint = nearbyPoints.find((p) => p.id === selectedId) || nearbyPoints[0] || null;

  const handleSearchLocation = (e) => {
    e.preventDefault();
    const q = locationQuery.trim().toLowerCase();
    const match = WARD_PRESETS.find((w) => q.includes(w.label.split(" ")[0].toLowerCase()));
    if (match) {
      setUserCoords({ lat: match.lat, lng: match.lng });
      setSelectedId(null);
      setStatusMsg(`Showing BBMP dump points within 1 km of ${match.label}.`);
      return;
    }
    const coordMatch = q.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
    if (coordMatch) {
      setUserCoords({ lat: Number(coordMatch[1]), lng: Number(coordMatch[2]) });
      setSelectedId(null);
      setStatusMsg("Showing BBMP dump points within 1 km of entered coordinates.");
      return;
    }
    setStatusMsg("Pick a Bengaluru ward preset (Indiranagar, Koramangala, Jayanagar, MG Road), enter lat,lng, or click Use GPS.");
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) return setStatusMsg("GPS is unavailable in this browser.");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserCoords({ lat: latitude, lng: longitude });
        setLocationQuery(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        setSelectedId(null);
        setStatusMsg("Updated to your current GPS location (1 km radius).");
      },
      () => setStatusMsg("Could not read GPS permission. Select a ward preset above.")
    );
  };

  const handleEasyDump = (point) => {
    setSelectedId(point.id);
    setDumpPass({
      code: `DUMP-${Math.floor(10000 + Math.random() * 90000)}`,
      pointName: point.name,
      distKm: point.distKm,
      ward: point.ward,
    });
  };

  return (
    <div className="db-shell">
      <div className="db-main">
        <header className="db-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button type="button" className="db-view-all" onClick={() => navigate("/nearest-disposal")} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <ArrowLeft size={14} /> Back to Smart Disposal
            </button>
            <strong style={{ fontSize: 14 }}>Nearby BBMP Dump (Under 1 km)</strong>
          </div>
          <div className="db-topbar-right">
            <div className="db-live-pill"><span className="db-dot" />{nearbyPoints.length} Within 1 km</div>
          </div>
        </header>

        <main className="db-content">
          <div className="db-section-head">
            <div>
              <div className="db-eyebrow">EASY DUMP RADIUS FILTER</div>
              <h2 className="db-page-title">Nearby BBMP Dump Points</h2>
              <p className="db-page-sub">Enter your location to find easy BBMP dump spots strictly within <strong>1.0 km</strong>.</p>
            </div>
          </div>

          <form onSubmit={handleSearchLocation} className="db-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 220, position: "relative", display: "flex", alignItems: "center" }}>
                <Search size={15} color="#64748b" style={{ position: "absolute", left: 11 }} />
                <input type="text" value={locationQuery} onChange={(e) => setLocationQuery(e.target.value)} placeholder="Enter area (e.g. Indiranagar) or lat,lng" style={{ width: "100%", padding: "9px 12px 9px 34px", border: "1px solid #cbd5e1", borderRadius: 8, fontSize: 13 }} />
              </div>
              <button type="submit" className="db-disposal-btn">Filter &lt; 1 km</button>
              <button type="button" className="db-view-all" onClick={handleUseGps} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Crosshair size={14} /> Use GPS
              </button>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 11.5, color: "#64748b" }}>Quick wards:</span>
              {WARD_PRESETS.map((preset) => (
                <button key={preset.label} type="button" className="db-view-all" style={{ padding: "4px 10px", fontSize: 11.5 }} onClick={() => { setLocationQuery(preset.label); setUserCoords({ lat: preset.lat, lng: preset.lng }); setSelectedId(null); setStatusMsg(`Showing BBMP dump points within 1 km of ${preset.label}.`); }}>
                  {preset.label}
                </button>
              ))}
            </div>
            {statusMsg && <div style={{ fontSize: 12, color: "#0b6e45" }}>{statusMsg}</div>}
          </form>

          {dumpPass && (
            <div className="db-card" style={{ background: "#f0fdf4", borderColor: "#86efac", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#166534", fontSize: 13 }}>
                <CheckCircle2 size={20} />
                <span><strong>Easy Dump Pass: {dumpPass.code}</strong> — {dumpPass.pointName} ({dumpPass.distKm} km · {dumpPass.ward})</span>
              </div>
              <button type="button" className="db-view-all" onClick={() => setDumpPass(null)}>Dismiss</button>
            </div>
          )}

          <section className="db-analytics-grid">
            <div className="db-map-card">
              <div className="db-map-header-inline">
                <div><h3>1 km Radius Map</h3><p>Center: {userCoords.lat.toFixed(4)}, {userCoords.lng.toFixed(4)}</p></div>
              </div>
              <div className="db-leaflet-wrap" style={{ minHeight: 380 }}>
                <MapContainer key={`${userCoords.lat}-${userCoords.lng}`} center={[userCoords.lat, userCoords.lng]} zoom={15} scrollWheelZoom={false} className="db-leaflet-map">
                  <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Circle center={[userCoords.lat, userCoords.lng]} radius={1000} pathOptions={{ color: "#0b6e45", weight: 2, fillColor: "#159a63", fillOpacity: 0.1 }} />
                  <CircleMarker center={[userCoords.lat, userCoords.lng]} radius={8} pathOptions={{ color: "#fff", weight: 2, fillColor: "#2563eb", fillOpacity: 1 }}>
                    <Popup>Your Location</Popup>
                  </CircleMarker>
                  {nearbyPoints.map((pt) => (
                    <CircleMarker key={pt.id} center={[pt.lat, pt.lng]} radius={activePoint?.id === pt.id ? 12 : 9} pathOptions={{ color: "#fff", weight: 2, fillColor: activePoint?.id === pt.id ? "#0b6e45" : "#159a63", fillOpacity: 0.95 }} eventHandlers={{ click: () => setSelectedId(pt.id) }}>
                      <Popup><strong>{pt.name}</strong><br />Distance: <strong>{pt.distKm} km</strong><br />{pt.wasteAccepted}</Popup>
                    </CircleMarker>
                  ))}
                </MapContainer>
              </div>
            </div>

            <div className="db-side-stack">
              {nearbyPoints.length === 0 ? (
                <div className="db-card" style={{ textAlign: "center", padding: 24 }}>
                  <Trash2 size={24} color="#64748b" style={{ marginBottom: 8 }} />
                  <h4 style={{ margin: "0 0 6px" }}>No BBMP Dump Within 1.0 km</h4>
                  <p className="db-page-sub">Try another Bengaluru ward preset above or update your GPS location.</p>
                </div>
              ) : (
                nearbyPoints.map((pt) => (
                  <div key={pt.id} className="db-card" onClick={() => setSelectedId(pt.id)} style={{ cursor: "pointer", borderColor: activePoint?.id === pt.id ? "#159a63" : "#e2e8f0", background: activePoint?.id === pt.id ? "#f0fdf4" : "#fff", display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <div>
                        <strong style={{ fontSize: 13.5 }}>{pt.name}</strong>
                        <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 2 }}><MapPin size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />{pt.ward}</div>
                      </div>
                      <span className="db-tag is-green">{pt.distKm} km</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: "#475569" }}>Accepted: <strong>{pt.wasteAccepted}</strong> · <Clock size={12} style={{ verticalAlign: "middle", marginRight: 3 }} />{pt.hours}</div>
                    <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                      <button type="button" className="db-disposal-btn" style={{ flex: 1, padding: "7px 10px", fontSize: 12 }} onClick={(e) => { e.stopPropagation(); handleEasyDump(pt); }}>Easy Dump Here</button>
                      <button type="button" className="db-view-all" style={{ padding: "7px 10px", fontSize: 12, display: "inline-flex", alignItems: "center", gap: 4 }} onClick={(e) => { e.stopPropagation(); window.open(`https://www.google.com/maps/dir/?api=1&origin=${userCoords.lat},${userCoords.lng}&destination=${pt.lat},${pt.lng}`, "_blank", "noopener,noreferrer"); }}>
                        <Navigation size={12} /> Directions
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
