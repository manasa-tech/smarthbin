import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import CitySimulator from "./pages/CitySimulator";
import WasteClassifier from "./pages/WasteClassifier";
import RouteOptimizer from "./pages/RouteOptimizer";
import OverflowPrediction from "./pages/OverflowPrediction";
import CitizenReports from "./pages/CitizenReports";
import ReportsHistory from "./pages/ReportsHistory";

export default function App() {
  return (
    <BrowserRouter>
      <Sidebar />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/simulator" element={<CitySimulator />} />
        <Route path="/classifier" element={<WasteClassifier />} />
        <Route path="/optimizer" element={<RouteOptimizer />} />
        <Route path="/overflow" element={<OverflowPrediction />} />
        <Route path="/reports" element={<CitizenReports />} />
        <Route path="/history" element={<ReportsHistory />} />
      </Routes>
    </BrowserRouter>
  );
}