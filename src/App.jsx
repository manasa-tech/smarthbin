import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Landing from "./pages/LandingPageNew";
import Dashboard from "./pages/Dashboard";
import Signup from "./pages/Signup";
import CitySimulator from "./pages/CitySimulator";
import AIWasteClassifier from "./pages/AIClassifier";
import RouteOptimizer from "./pages/RouteOptimizer";
import OverflowPrediction from "./pages/OverflowPrediction";
import CitizenReports from "./pages/CitizenReports";
import ReportsHistory from "./pages/ReportsHistory";
import SmartDisposal from "./pages/SmartDisposal";
import FloatingAssistant from "./components/ai/FloatingAssistant";
import "./App.css";

function ProtectedRoute({ children }) {
  const isAuthenticated = Boolean(localStorage.getItem("smartbin_user"));
  return isAuthenticated ? children : <Navigate to="/signup" replace />;
}

function AppShell({ children, mobileOpen, setMobileOpen }) {
  return (
    <div className="app-shell">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="app-main">
        <Header onMenuClick={() => setMobileOpen(true)} />
        <main className="page-content">{children}</main>
        <FloatingAssistant />
      </div>
    </div>
  );
}

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/smart-disposal"
        element={
          <ProtectedRoute>
            <AppShell mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}>
              <SmartDisposal />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppShell mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}>
              <Dashboard />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/simulator"
        element={
          <ProtectedRoute>
            <AppShell mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}>
              <CitySimulator />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/classifier"
        element={
          <ProtectedRoute>
            <AppShell mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}>
              <AIWasteClassifier />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/routes"
        element={
          <ProtectedRoute>
            <AppShell mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}>
              <RouteOptimizer />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/prediction"
        element={
          <ProtectedRoute>
            <AppShell mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}>
              <OverflowPrediction />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <AppShell mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}>
              <CitizenReports />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <AppShell mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}>
              <ReportsHistory />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={
          Boolean(localStorage.getItem("smartbin_user")) ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/signup" replace />
          )
        }
      />
    </Routes>
  );
}