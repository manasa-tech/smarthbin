const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export async function checkBackendHealth() {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) throw new Error(`Health check failed (${res.status})`);
  return res.json();
}

export async function fetchBins() {
  const res = await fetch(`${API_BASE}/api/bins`);
  if (!res.ok) throw new Error(`Failed to fetch bins (${res.status})`);
  return res.json();
}

export async function updateBinFill(binId, fillLevel) {
  const res = await fetch(`${API_BASE}/api/bins/${encodeURIComponent(binId)}/fill`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fillLevel }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Failed to update bin (${res.status})`);
  return data;
}

export async function fetchReports() {
  const res = await fetch(`${API_BASE}/api/reports`);
  if (!res.ok) throw new Error(`Failed to fetch reports (${res.status})`);
  return res.json();
}

export async function submitReport({ binId, issueType, description }) {
  const res = await fetch(`${API_BASE}/api/reports`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ binId, issueType, description }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Failed to submit report (${res.status})`);
  return data.report;
}

export async function sendAiChat(message, history = []) {
  const res = await fetch(`${API_BASE}/api/ai/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Chat failed (${res.status})`);
  return data.reply;
}

export async function classifyWaste(itemDescription, binFillLevel) {
  const res = await fetch(`${API_BASE}/api/ai/classify-waste`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ itemDescription, binFillLevel }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Classification failed (${res.status})`);
  return data.result;
}