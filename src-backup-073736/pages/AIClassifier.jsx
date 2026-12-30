import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Camera,
  CheckCircle2,
  ChevronDown,
  FileText,
  History,
  LayoutGrid,
  Leaf,
  MapPin,
  MessageSquare,
  Package,
  Recycle,
  Route,
  ScanLine,
  Search,
  Trash2,
  TrendingUp,
  Upload,
  Wine,
} from "lucide-react";
import "../style/AIClassifier.css";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", path: "/dashboard", Icon: LayoutGrid },
  { id: "simulator", label: "City Simulator", path: "/city-simulator", Icon: Route },
  { id: "classifier", label: "AI Waste Classifier", path: "/ai-classifier", Icon: Recycle },
  { id: "optimizer", label: "Route Optimizer", path: "/route-optimizer", Icon: Route },
  { id: "prediction", label: "Overflow Prediction", path: "/overflow-prediction", Icon: TrendingUp },
  { id: "reports", label: "Citizen Reports", path: "/citizen-reports", Icon: FileText },
  { id: "history", label: "Reports History", path: "/reports-history", Icon: History },
];

const INITIAL_BREAKDOWN = {
  organic: 0,
  recyclable: 0,
  plastic: 0,
  others: 0,
};

export default function AIClassifier() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Waiting for image scan...");
  const [actionText, setActionText] = useState(
    "Upload a waste image or open live scanner to get routing recommendations."
  );
  const [insightText, setInsightText] = useState(
    "Scanner idle. Upload an image or capture from camera to analyze waste composition."
  );
  const [breakdown, setBreakdown] = useState(INITIAL_BREAKDOWN);
  const [totals, setTotals] = useState({
    analyzed: 1428,
    accuracy: "98.2% Accuracy",
    organicAvg: "0% Avg",
    recyclableAvg: "0% Avg",
    plasticAvg: "0% Avg",
    liveBins: 28,
  });

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const analyzeImageFile = async (file) => {
    if (!file) return;
    stopCamera();

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setFileName(file.name);
    setScanning(true);
    setStatusMessage("Running Gemma-3 4B vision scan...");
    setInsightText("Analyzing " + file.name + " via local Ollama vision...");

    try {
      const baseUrl = import.meta.env?.VITE_API_URL || "";
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`${baseUrl}/api/classify`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("API unavailable");
      const data = await res.json();

      const nextBreakdown = {
        organic: Number(data.organic ?? 0),
        recyclable: Number(data.recyclable ?? 0),
        plastic: Number(data.plastic ?? 0),
        others: Number(data.others ?? 0),
      };

      setBreakdown(nextBreakdown);
      setScanned(true);
      setStatusMessage("Scan complete");
      setActionText(
        data.suggestedAction ||
          "Route to nearest segregated collection point and verify bin capacity."
      );
      setInsightText(
        data.insight || "Detected primary waste stream in " + file.name + "."
      );
      setTotals((prev) => ({
        ...prev,
        analyzed: prev.analyzed + 1,
        organicAvg: `${nextBreakdown.organic}% Avg`,
        recyclableAvg: `${nextBreakdown.recyclable}% Avg`,
        plasticAvg: `${nextBreakdown.plastic}% Avg`,
      }));
    } catch {
      const lower = file.name.toLowerCase();
      const nextBreakdown =
        lower.includes("plastic") || lower.includes("bottle")
          ? { organic: 10, recyclable: 25, plastic: 55, others: 10 }
          : lower.includes("paper") || lower.includes("cardboard")
          ? { organic: 12, recyclable: 72, plastic: 8, others: 8 }
          : { organic: 54, recyclable: 22, plastic: 16, others: 8 };

      setBreakdown(nextBreakdown);
      setScanned(true);
      setStatusMessage("Local preview estimate (backend offline)");
      setActionText(
        nextBreakdown.plastic >= 40
          ? "Dispatch to dry-waste / PET recycling route."
          : "Dispatch to wet-waste / composting collection route."
      );
      setInsightText(
        "Fallback estimate for " + file.name + ". Connect /api/classify for live analysis."
      );
      setTotals((prev) => ({
        ...prev,
        analyzed: prev.analyzed + 1,
        organicAvg: `${nextBreakdown.organic}% Avg`,
        recyclableAvg: `${nextBreakdown.recyclable}% Avg`,
        plasticAvg: `${nextBreakdown.plastic}% Avg`,
      }));
    } finally {
      setScanning(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) analyzeImageFile(file);
  };

  const openLiveCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setStatusMessage("Live webcam active...");
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setStatusMessage("Camera permission unavailable. Upload an image instead.");
    }
  };

  const captureFrame = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (blob) {
        const shot = new File([blob], `webcam-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        analyzeImageFile(shot);
      }
    }, "image/jpeg");
  };

  const resetScanner = () => {
    stopCamera();
    setPreviewUrl("");
    setFileName("");
    setScanned(false);
    setBreakdown(INITIAL_BREAKDOWN);
    setStatusMessage("Waiting for image scan...");
    setActionText(
      "Upload a waste image or open live scanner to get routing recommendations."
    );
    setInsightText(
      "Scanner idle. Upload an image or capture from camera to analyze waste composition."
    );
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleConfirmLog = () => {
    if (!scanned) return;
    setStatusMessage("Composition logged to SmartBin records.");
    setInsightText("Logged " + (fileName || "capture") + " to Bengaluru bin telemetry.");
  };

  return (
    <div className="ac-shell">
      <aside className="ac-sidebar">
        <div className="ac-brand">
          <div className="ac-brand-icon">
            <Trash2 size={20} />
          </div>
          <div>
            <div className="ac-brand-title">SmartBin</div>
            <div className="ac-brand-sub">Smart Waste Management</div>
          </div>
        </div>

        <div className="ac-nav-heading">MAIN MENU</div>
        <nav className="ac-nav">
          {NAV_ITEMS.map(({ id, label, path, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => navigate(path)}
              className={`ac-nav-item ${id === "classifier" ? "is-active" : ""}`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="ac-main">
        <header className="ac-topbar">
          <div className="ac-search-box">
            <Search size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SmartBin, bins, routes..."
              aria-label="Search SmartBin, bins, routes"
            />
            <kbd className="ac-kbd">Ctrl+K</kbd>
          </div>

          <div className="ac-topbar-right">
            <div className="ac-live-pill">
              <span className="ac-dot" />
              {totals.liveBins} Bins Live
            </div>

            <button
              type="button"
              className="ac-bell-btn"
              aria-label="Notifications"
              onClick={() => navigate("/citizen-reports")}
            >
              <Bell size={17} />
              <span className="ac-badge-count">2</span>
            </button>

            <button
              type="button"
              className="ac-profile-btn"
              onClick={() => navigate("/profile")}
            >
              <span className="ac-avatar">SB</span>
              <span className="ac-profile-meta">
                <strong>SmartBin Admin</strong>
                <small>Administrator</small>
              </span>
              <ChevronDown size={15} />
            </button>
          </div>
        </header>

        <main className="ac-content">
          <section className="ac-page-header">
            <div>
              <div className="ac-eyebrow">AI OPERATIONS</div>
              <div className="ac-title-row">
                <span className="ac-wave-badge">AI</span>
                <h1>AI Waste Classifier</h1>
              </div>
              <p className="ac-subtitle">
                Real-time AI waste sorting, identification, and material analysis.
              </p>
              <div className="ac-model-meta">
                <span className="ac-dot" />
                AI Model Active • Last updated Ready to scan • Gemma-3 4B (Ollama)
              </div>
            </div>

            <button type="button" className="ac-scan-new-btn" onClick={resetScanner}>
              <ScanLine size={17} />
              Scan New Image
            </button>
          </section>

          <section className="ac-kpi-grid">
            <div className="ac-kpi-card">
              <div className="ac-kpi-icon is-mint">
                <ScanLine size={21} />
              </div>
              <div className="ac-kpi-body">
                <div className="ac-kpi-top">
                  <span>Total Analyzed</span>
                  <span className="ac-pill is-green">{totals.accuracy}</span>
                </div>
                <div className="ac-kpi-value">{totals.analyzed.toLocaleString()}</div>
                <div className="ac-kpi-sub">Waste images processed</div>
              </div>
            </div>

            <div className="ac-kpi-card">
              <div className="ac-kpi-icon is-leaf">
                <Leaf size={21} />
              </div>
              <div className="ac-kpi-body">
                <div className="ac-kpi-top">
                  <span>Organic Detected</span>
                  <span className="ac-pill is-green">{totals.organicAvg}</span>
                </div>
                <div className="ac-kpi-value">{breakdown.organic}%</div>
                <div className="ac-kpi-sub">Food, scraps &amp; natural</div>
              </div>
            </div>

            <div className="ac-kpi-card">
              <div className="ac-kpi-icon is-blue">
                <Package size={21} />
              </div>
              <div className="ac-kpi-body">
                <div className="ac-kpi-top">
                  <span>Recyclables Detected</span>
                  <span className="ac-pill is-blue">{totals.recyclableAvg}</span>
                </div>
                <div className="ac-kpi-value">{breakdown.recyclable}%</div>
                <div className="ac-kpi-sub">Cardboard, glass &amp; metal</div>
              </div>
            </div>

            <div className="ac-kpi-card">
              <div className="ac-kpi-icon is-amber">
                <Wine size={21} />
              </div>
              <div className="ac-kpi-body">
                <div className="ac-kpi-top">
                  <span>Plastics Detected</span>
                  <span className="ac-pill is-amber">{totals.plasticAvg}</span>
                </div>
                <div className="ac-kpi-value">{breakdown.plastic}%</div>
                <div className="ac-kpi-sub">PET, packaging &amp; films</div>
              </div>
            </div>
          </section>

          <section className="ac-section-labels">
            <h2>Image Inference &amp; Object Detection</h2>
            <h2>Classification Summary</h2>
          </section>

          <section className="ac-workspace">
            <div className="ac-card ac-scanner-card">
              <div className="ac-card-head">
                <h3>Waste Scanner — SmartBin Vision Input</h3>
                <p>Upload a waste photo, drag &amp; drop, or capture via webcam for Ollama analysis</p>
              </div>

              <div
                className={`ac-dropzone ${dragActive ? "is-drag" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(e) => analyzeImageFile(e.target.files?.[0])}
                />

                {cameraOpen ? (
                  <div className="ac-camera-box">
                    <video ref={videoRef} autoPlay playsInline className="ac-video" />
                    <div className="ac-camera-actions">
                      <button type="button" className="ac-btn-primary" onClick={captureFrame}>
                        Capture Frame
                      </button>
                      <button type="button" className="ac-btn-secondary" onClick={stopCamera}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : previewUrl ? (
                  <div className="ac-preview-box">
                    <img src={previewUrl} alt="Waste preview" className="ac-preview-img" />
                    <div className="ac-preview-name">{fileName}</div>
                  </div>
                ) : (
                  <div className="ac-drop-icon">
                    <ScanLine size={32} />
                  </div>
                )}

                <h4>{scanning ? "Scanning Waste Image..." : "Scan Waste Image with AI"}</h4>
                <p className="ac-drop-sub">
                  Drag and drop a waste image here, or choose an input option below
                </p>

                <div className="ac-drop-buttons">
                  <button
                    type="button"
                    className="ac-btn-primary"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={16} />
                    Upload Image
                  </button>
                  <button type="button" className="ac-btn-secondary" onClick={openLiveCamera}>
                    <Camera size={16} />
                    Use Live Camera
                  </button>
                </div>

                <div className="ac-supported">
                  Supports JPG, PNG, WEBP • Powered by Local Ollama Vision
                </div>
              </div>

              <div className="ac-scanner-footer">
                <div className="ac-footer-actions">
                  <button
                    type="button"
                    className={`ac-btn-confirm ${scanned ? "is-ready" : ""}`}
                    disabled={!scanned}
                    onClick={handleConfirmLog}
                  >
                    Confirm &amp; Log Composition
                  </button>
                  <button
                    type="button"
                    className="ac-btn-ghost"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Select Image
                  </button>
                </div>

                <div className="ac-map-link">
                  <span className="ac-dot" />
                  Bin Locations &amp; Classification Map
                </div>
              </div>
            </div>

            <div className="ac-side-stack">
              <div className="ac-card">
                <div className="ac-card-head">
                  <h3>Waste Composition Breakdown</h3>
                  <p className="ac-status-text">{statusMessage}</p>
                  <div className="ac-overall-bar">
                    <div
                      className="ac-overall-fill"
                      style={{ width: scanned ? "100%" : "0%" }}
                    />
                  </div>
                </div>

                <div className="ac-breakdown-list">
                  {[
                    { label: "Organic Waste", value: breakdown.organic, color: "#159a63" },
                    { label: "Recyclable Materials", value: breakdown.recyclable, color: "#3b82f6" },
                    { label: "Plastic Waste", value: breakdown.plastic, color: "#f59e0b" },
                    { label: "Others / Non-recyclable", value: breakdown.others, color: "#64748b" },
                  ].map((row) => (
                    <div key={row.label} className="ac-breakdown-row">
                      <div className="ac-breakdown-meta">
                        <span>{row.label}</span>
                        <strong>{row.value}%</strong>
                      </div>
                      <div className="ac-bar-track">
                        <div
                          className="ac-bar-fill"
                          style={{ width: `${row.value}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="ac-divider" />

                <div className="ac-action-block">
                  <h3>Suggested Smart Action</h3>
                  <p>{actionText}</p>
                  <div className="ac-pending-chip">
                    <CheckCircle2 size={15} />
                    {scanned ? "Ready to Log" : "Pending Scan Results"}
                  </div>
                </div>
              </div>

              <div className="ac-card ac-insights-card">
                <div className="ac-insights-head">
                  <h3>Model Insights &amp; Bin Status</h3>
                  <MapPin size={18} className="ac-pin" />
                </div>
                <p>{insightText}</p>
              </div>
            </div>
          </section>
        </main>
      </div>

      <button
        type="button"
        className="ac-chat-fab"
        aria-label="Open SmartBin Assistant"
        onClick={() => navigate("/citizen-reports")}
      >
        <MessageSquare size={22} />
      </button>
    </div>
  );
}