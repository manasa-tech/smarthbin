import ImageClassifier from "./components/ImageClassifier";
import Dashboard from "./pages/Dashboard";
import CitySimulator from "./pages/CitySimulator";
import AIWasteClassifier from "./pages/AIWasteClassifier";
import RouteOptimizer from "./pages/RouteOptimizer";
import OverflowPrediction from "./pages/OverflowPrediction";
import CitizenReports from "./pages/CitizenReports";
import ReportsHistory from "./pages/ReportsHistory";
import ProfilePage from "./pages/ProfilePage";
import EditProfile from "./pages/EditProfile";
import NearestDisposal from "./pages/NearestDisposal";
import NearbyVehical from "./pages/NearbyVehical";
import DropOffCenters from "./pages/DropOffCenters";
import SchedulePickup from "./pages/SchedulePickup";
import ReportRoadside from "./pages/ReportRoadside";
import NearbyBbmpDump from "./pages/NearbyBbmpDump";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import FloatingAssistant from "./components/FloatingAssistant";

const menu = {
  "Dashboard": "/dashboard",
  "City Simulator": "/city-simulator",
  "AI Waste Classifier": "/ai-classifier",
  "Route Optimizer": "/route-optimizer",
  "Overflow Prediction": "/overflow-prediction",
  "Citizen Reports": "/citizen-reports",
  "Reports History": "/reports-history",
};

function GlobalClicks() {
  const navigate = useNavigate();
  useEffect(() => {
    function handle(e) {
      const item = e.target.closest("aside button, aside a");
      const profile = e.target.closest('header [class*="admin"], header [class*="profile"], header [class*="avatar"]');
      const label = item ? item.textContent.replace(/^[^A-Za-z]+/, "").trim() : "";
      const to = profile ? "/profile" : menu[label];
      if (!to) return;
      e.preventDefault();
      e.stopPropagation();
      navigate(to);
    }
    document.addEventListener("click", handle, true);
    return () => document.removeEventListener("click", handle, true);
  }, [navigate]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <GlobalClicks />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/city-simulator" element={<CitySimulator />} />
        <Route path="/simulator" element={<CitySimulator />} />
        <Route path="/ai-classifier" element={<AIWasteClassifier />} />
        <Route path="/classifier" element={<AIWasteClassifier />} />
        <Route path="/route-optimizer" element={<RouteOptimizer />} />
        <Route path="/optimizer" element={<RouteOptimizer />} />
        <Route path="/overflow-prediction" element={<OverflowPrediction />} />
        <Route path="/overflow" element={<OverflowPrediction />} />
        <Route path="/citizen-reports" element={<CitizenReports />} />
        <Route path="/reports" element={<CitizenReports />} />
        <Route path="/reports-history" element={<ReportsHistory />} />
        <Route path="/history" element={<ReportsHistory />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/edit-profile" element={<EditProfile />} />
        <Route path="/nearest-disposal" element={<NearestDisposal />} />
        <Route path="/nearby-vehicles" element={<NearbyVehical />} />
        <Route path="/drop-off-centers" element={<DropOffCenters />} />
        <Route path="/schedule-pickup" element={<SchedulePickup />} />
        <Route path="/report-roadside" element={<ReportRoadside />} />
        <Route path="/nearby-bbmp-dump" element={<NearbyBbmpDump />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <FloatingAssistant />
      <ImageClassifier />
    </BrowserRouter>
  );
}
