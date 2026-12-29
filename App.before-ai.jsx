import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import CitySimulator from "./pages/CitySimulator";
import AIWasteClassifier from "./pages/AIWasteClassifier";
import RouteOptimizer from "./pages/RouteOptimizer";
import OverflowPrediction from "./pages/OverflowPrediction";
import CitizenReports from "./pages/CitizenReports";
import ReportsHistory from "./pages/ReportsHistory";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/simulator" element={<CitySimulator />} />
        <Route path="/classifier" element={<AIWasteClassifier />} />
        <Route path="/optimizer" element={<RouteOptimizer />} />
        <Route path="/overflow" element={<OverflowPrediction />} />
        <Route path="/reports" element={<CitizenReports />} />
        <Route path="/history" element={<ReportsHistory />} />
        <Route path="/reports-history" element={<ReportsHistory />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
