import { useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Landing from "./pages/LandingPageNew";

import Dashboard from "./pages/Dashboard";
import Signup from "./pages/Signup";
import CitySimulator from "./pages/CitySimulator";

import AIClassifier from "./pages/AIClassifier";
import RouteOptimizer from "./pages/RouteOptimizer";
import OverflowPrediction from "./pages/OverflowPrediction";
import CitizenReports from "./pages/CitizenReports";
import ReportsHistory from "./pages/ReportsHistory";
import FloatingAssistant from "./components/ai/FloatingAssistant";
import "./App.css";

function ProtectedRoute({ children }) {
  const isAuthenticated = Boolean(localStorage.getItem("smartbin_user"));
  return isAuthenticated ? children : <Navigate to="/signup" replace />;
}

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const isPublicPage =
    location.pathname === "/" || location.pathname === "/signup";

  if (isPublicPage) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="app-main">
        <Header onMenuClick={() => setMobileOpen(true)} />

        <main className="page-content">
          <Routes>
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/simulator"
              element={
                <ProtectedRoute>
                  <CitySimulator />
                </ProtectedRoute>
              }
            />
            <Route
              path="/classifier"
              element={
                <ProtectedRoute>
                  <AIClassifier />
                </ProtectedRoute>
              }
            />
            <Route
              path="/routes"
              element={
                <ProtectedRoute>
                  <RouteOptimizer />
                </ProtectedRoute>
              }
            />
            <Route
              path="/prediction"
              element={
                <ProtectedRoute>
                  <OverflowPrediction />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <CitizenReports />
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <ReportsHistory />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <FloatingAssistant />
      </div>
    </div>
  );
}