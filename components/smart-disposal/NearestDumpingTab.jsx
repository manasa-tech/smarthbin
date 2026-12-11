import React, { useMemo, useState } from "react";
import { Navigation, Clock3, ShieldCheck } from "lucide-react";

const DUMPING_CENTERS = [
  {
    id: "DWCC-01",
    name: "Indiranagar Dry Waste Collection Centre (DWCC)",
    type: "Dry / Recyclable",
    accepted: ["Dry / Recyclable", "Plastic", "All"],
    address: "100 Feet Rd, HAL 2nd Stage, Indiranagar, Bengaluru",
    lat: 12.9784,
    lng: 77.6408,
    hours: "7:00 AM – 6:00 PM",
    capacityStatus: "Available",
  },
  {
    id: "BIO-02",
    name: "Koramangala Biomethanization & Composting Unit",
    type: "Wet / Organic",
    accepted: ["Wet / Organic", "All"],
    address: "4th Block, Koramangala, Bengaluru",
    lat: 12.9352,
    lng: 77.6245,
    hours: "6:30 AM – 7:00 PM",
    capacityStatus: "Available",
  },
  {
    id: "EW-03",
    name: "MG Road Authorized E-Waste & Hazardous Drop Hub",
    type: "E-Waste & Hazardous",
    accepted: ["E-Waste & Hazardous", "All"],
    address: "Church Street Junction, MG Road, Bengaluru",
    lat: 12.9756,
    lng: 77.6067,
    hours: "9:00 AM – 8:00 PM",
    capacityStatus: "Available",
  },
  {
    id: "DWCC-04",
    name: "Malleshwaram Material Recovery & Plastic Facility",
    type: "Plastic",
    accepted: ["Plastic", "Dry / Recyclable", "All"],
    address: "8th Cross Rd, Malleshwaram, Bengaluru",
    lat: 13.0035,
    lng: 77.5692,
    hours: "7:00 AM – 6:30 PM",
    capacityStatus: "Available",
  },
  {
    id: "CD-05",
    name: "Whitefield Transfer & Bulk Debris Station",
    type: "Bulk / C&D",
    accepted: ["Bulk / C&D", "All"],
    address: "ITPL Main Rd, Whitefield, Bengaluru",
    lat: 12.9698,
    lng: 77.7499,
    hours: "6:00 AM – 8:00 PM",
    capacityStatus: "Available",
  },
];

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function NearestDumpingTab({ userCoords, liveBins }) {
  const [wasteFilter, setWasteFilter] = useState("All");

  const nearestLocations = useMemo(() => {
    const availableSmartBins = liveBins
      .filter((b) => Number(b.fill_level ?? b.fill ?? 0) < 85)
      .map((b, idx) => ({
        id: b.bin_id ?? b.id ?? `SMARTBIN-${idx + 1}`,
        name: `SmartBin #${b.bin_id ?? b.id ?? idx + 1} (${b.location ?? b.zone ?? "Bengaluru"})`,
        type: b.type ?? "Mixed",
        accepted: ["All", b.type ?? "Mixed", "Wet / Organic", "Dry / Recyclable", "Plastic"],
        address: b.location ?? b.area ?? "Bengaluru SmartZone",
        lat: Number(b.lat ?? userCoords.lat + (idx % 4) * 0.01),
        lng: Number(b.lng ?? userCoords.lng + (idx % 3) * 0.01),
        hours: "24/7 Automated SmartBin",
        capacityStatus: `${100 - Number(b.fill_level ?? b.fill ?? 30)}% Free Space`,
      }));

    return [...DUMPING_CENTERS, ...availableSmartBins]
      .filter(
        (site) =>
          wasteFilter === "All" ||
          site.accepted.some((a) => a.toLowerCase().includes(wasteFilter.toLowerCase()))
      )
      .map((site) => {
        const km = haversineKm(userCoords.lat, userCoords.lng, site.lat, site.lng);
        return {
          ...site,
          distanceKm: Number(km.toFixed(1)),
          walkMins: Math.max(2, Math.round((km / 4.8) * 60)),
        };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [liveBins, userCoords, wasteFilter]);

  return (
    <section className="sd-section">
      <div className="sd-filter-row">
        <span className="sd-filter-label">Filter by Waste Stream:</span>
        {[
          "All",
          "Wet / Organic",
          "Dry / Recyclable",
          "Plastic",
          "E-Waste & Hazardous",
          "Bulk / C&D",
        ].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setWasteFilter(cat)}
            className={`sd-chip ${wasteFilter === cat ? "sd-chip--active" : ""}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="sd-grid">
        {nearestLocations.map((site) => (
          <article key={site.id} className="sd-card">
            <div className="sd-card-top">
              <span className="sd-badge sd-badge--green">{site.type}</span>
              <span className="sd-distance">
                {site.distanceKm} km • ~{site.walkMins} min walk
              </span>
            </div>

            <h3 className="sd-card-title">{site.name}</h3>
            <p className="sd-card-addr">{site.address}</p>

            <div className="sd-card-meta">
              <span>
                <Clock3 size={14} /> {site.hours}
              </span>
              <span className="sd-avail">
                <ShieldCheck size={14} /> {site.capacityStatus}
              </span>
            </div>

            <div className="sd-card-actions">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${site.lat},${site.lng}`}
                target="_blank"
                rel="noreferrer"
                className="sd-nav-btn"
              >
                <Navigation size={15} />
                Navigate to Drop-Off
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}