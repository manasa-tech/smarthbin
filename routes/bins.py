from datetime import datetime, timezone
from flask import Blueprint, jsonify, request
from db import get_collection

bins_bp = Blueprint("bins", __name__)

FALLBACK_BINS = [
    {"id": "BIN-01", "zone": "Indiranagar", "fillLevel": 92, "status": "FULL", "wasteType": "Mixed"},
    {"id": "BIN-02", "zone": "Koramangala", "fillLevel": 58, "status": "OK", "wasteType": "Recyclable"},
    {"id": "BIN-03", "zone": "Whitefield", "fillLevel": 74, "status": "NEAR_FULL", "wasteType": "Organic"},
]


def compute_status(fill_level: float) -> str:
    if fill_level >= 85:
        return "FULL"
    if fill_level >= 65:
        return "NEAR_FULL"
    return "OK"


@bins_bp.get("/api/bins")
def list_bins():
    col = get_collection("bins")
    if col is not None:
        try:
            docs = list(col.find({}, {"_id": 0}))
            if docs:
                return jsonify({"bins": docs, "source": "mongodb"})
        except Exception:
            pass
    return jsonify({"bins": FALLBACK_BINS, "source": "fallback"})


@bins_bp.patch("/api/bins/<bin_id>/fill")
def update_bin_fill(bin_id: str):
    body = request.get_json(silent=True) or {}
    if "fillLevel" not in body:
        return jsonify({"error": "fillLevel is required"}), 400

    try:
        fill_level = max(0.0, min(100.0, float(body["fillLevel"])))
    except (TypeError, ValueError):
        return jsonify({"error": "fillLevel must be a number between 0 and 100"}), 400

    status = compute_status(fill_level)
    updated_at = datetime.now(timezone.utc).isoformat()

    col = get_collection("bins")
    if col is not None:
        try:
            col.update_one(
                {"id": bin_id},
                {
                    "$set": {"fillLevel": fill_level, "status": status, "updatedAt": updated_at},
                    "$setOnInsert": {"id": bin_id, "zone": "General", "wasteType": "Mixed"},
                },
                upsert=True,
            )
            readings = get_collection("bin_readings")
            if readings is not None:
                readings.insert_one({"binId": bin_id, "fillLevel": fill_level, "recordedAt": updated_at})
        except Exception:
            pass

    return jsonify({"id": bin_id, "fillLevel": fill_level, "status": status, "updatedAt": updated_at})