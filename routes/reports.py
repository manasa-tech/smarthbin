from datetime import datetime, timezone
from uuid import uuid4
from flask import Blueprint, jsonify, request
from db import get_collection

reports_bp = Blueprint("reports", __name__)
MEMORY_REPORTS = []


@reports_bp.get("/api/reports")
def get_reports():
    col = get_collection("citizen_reports")
    if col is not None:
        try:
            docs = list(col.find({}, {"_id": 0}).sort("createdAt", -1))
            return jsonify({"reports": docs, "source": "mongodb"})
        except Exception:
            pass
    return jsonify({"reports": MEMORY_REPORTS, "source": "memory"})


@reports_bp.post("/api/reports")
def create_report():
    body = request.get_json(silent=True) or {}
    issue_type = (body.get("issueType") or "").strip()
    description = (body.get("description") or "").strip()
    bin_id = (body.get("binId") or "").strip() or None

    if not issue_type or not description:
        return jsonify({"error": "issueType and description are required"}), 400

    report = {
        "id": str(uuid4())[:8],
        "binId": bin_id,
        "issueType": issue_type,
        "description": description,
        "status": "OPEN",
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }

    col = get_collection("citizen_reports")
    if col is not None:
        try:
            col.insert_one(dict(report))
        except Exception:
            MEMORY_REPORTS.insert(0, report)
    else:
        MEMORY_REPORTS.insert(0, report)

    return jsonify({"report": report}), 201