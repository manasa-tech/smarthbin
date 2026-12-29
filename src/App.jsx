import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import FloatingAssistant from "./components/FloatingAssistant";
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
const paths = {
  "Dashboard": "/",
  "City Simulator": "/simulator",

  "AI Waste Classifier": "/classifier",
  "Route Optimizer": "/optimizer",
  "Overflow Prediction": "/overflow",
  "Citizen Reports": "/reports",
  "Reports History": "/history",
};

function GlobalClicks() {
  const navigate = useNavigate();
  useEffect(() => {
    function handle(e) {
      const item = e.target.closest("aside button, aside a");
      const profile = e.target.closest('header [class*="admin"], header [class*="avatar"]');
      const to = profile ? "/profile" : item && paths[item.textContent.trim()];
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
        <Route path="/" element={<Dashboard />} />
        <Route path="/simulator" element={<CitySimulator />} />
        <Route path="/classifier" element={<AIWasteClassifier />} />
        <Route path="/optimizer" element={<RouteOptimizer />} />
        <Route path="/nearest-disposal" element={<NearestDisposal />} />
        <Route path="/overflow" element={<OverflowPrediction />} />
        <Route path="/reports" element={<CitizenReports />} />
        <Route path="/history" element={<ReportsHistory />} />
        <Route path="/reports-history" element={<ReportsHistory />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/edit-profile" element={<EditProfile />} />
        <Route path="/route-optimizer" element={<RouteOptimizer />} />
        <Route path="/ai-classifier" element={<AIWasteClassifier />} />
        <Route path="/overflow-prediction" element={<OverflowPrediction />} />
        <Route path="/city-simulator" element={<CitySimulator />} />
        <Route path="/citizen-reports" element={<CitizenReports />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
      <FloatingAssistant />
    </BrowserRouter>
  );
}
