import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import NearestDisposal from "./pages/NearestDisposal";
import NearbyVehicles from "./pages/NearbyVehical";
import DropOffCenters from "./pages/DropOffCenters";
import SchedulePickup from "./pages/SchedulePickup";
import ReportRoadside from "./pages/ReportRoadside";
import NearbyBbmpDump from "./pages/NearbyBbmpDump";

// inside <Routes>

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/nearest-disposal" element={<NearestDisposal />} />
        <Route path="/nearby-vehicles" element={<NearbyVehicles />} />
        <Route path="/drop-off-centers" element={<DropOffCenters />} />
        <Route path="/report-roadside" element={<ReportRoadside />} />
        <Route path="/nearby-bbmp-dump" element={<NearbyBbmpDump />} />

        <Route path="/schedule-pickup" element={<SchedulePickup />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}