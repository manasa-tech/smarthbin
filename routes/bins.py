import sqlite3
from flask import Blueprint, jsonify, request
from config import Config

bins_bp = Blueprint("bins", __name__)

SEED_BINS = [
    ("BIN-BLR-01", "West Bengaluru Hub", 12.9784, 77.5522, 85, "Mixed"),
    ("BIN-BLR-02", "Central Bengaluru Station", 12.9825, 77.5850, 40, "Organic"),
    ("BIN-BLR-03", "East Bengaluru Tech Corridor", 12.9760, 77.6180, 95, "Recyclable"),
    ("BIN-BLR-04", "Indiranagar 100ft Rd", 12.9784, 77.6408, 92, "Plastic"),
    ("BIN-BLR-05", "Koramangala 4th Block", 12.9352, 77.6245, 58, "Organic"),
]


def _get_conn():
    db_path = getattr(Config, "DATABASE_PATH", "smartbin.db")
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS bins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            bin_id TEXT UNIQUE NOT NULL,
            location TEXT NOT NULL,
            lat REAL NOT NULL,
            lng REAL NOT NULL,
            fill_level REAL NOT NULL DEFAULT 0,
            type TEXT NOT NULL DEFAULT 'Mixed',
            status TEXT NOT NULL DEFAULT 'Normal',
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    count = conn.execute("SELECT COUNT(*) AS c FROM bins").fetchone()["c"]
    if count == 0:
        for b_id, loc, lat, lng, fill, b_type in SEED_BINS:
            st = _compute_status(fill)
            conn.execute(
                """
                INSERT OR IGNORE INTO bins (bin_id, location, lat, lng, fill_level, type, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (b_id, loc, lat, lng, fill, b_type, st),
            )
        conn.commit()
    return conn


def _compute_status(fill):
    val = float(fill)
    if val >= 90:
        return "Overflowing"
    if val >= 70:
        return "Nearly Full"
    return "Normal"


@bins_bp.route("/api/bins", methods=["GET"])
def get_bins():
    conn = _get_conn()
    rows = conn.execute("SELECT * FROM bins ORDER BY id ASC").fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows]), 200


@bins_bp.route("/api/bins/<bin_id>/fill", methods=["POST", "PATCH"])
def update_bin_fill(bin_id):
    data = request.get_json(silent=True) or {}
    conn = _get_conn()
    row = conn.execute(
        "SELECT * FROM bins WHERE bin_id = ? OR CAST(id AS TEXT) = ?",
        (bin_id, bin_id),
    ).fetchone()

    if not row:
        conn.close()
        return jsonify({"error": "Bin not found"}), 404

    current_fill = float(row["fill_level"])
    raw_fill = data.get("fill_level") if "fill_level" in data else data.get("fillLevel")
    if raw_fill is not None:
        try:
            new_fill = max(0.0, min(100.0, float(raw_fill)))
        except (TypeError, ValueError):
            conn.close()
            return jsonify({"error": "Invalid fill value"}), 400
    else:
        try:
            delta = float(data.get("delta", 12.0))
        except (TypeError, ValueError):
            conn.close()
            return jsonify({"error": "Invalid delta value"}), 400
        new_fill = max(0.0, min(100.0, current_fill + delta))

    new_type = str(data.get("type") or data.get("category") or row["type"]).strip() or row["type"]
    new_status = _compute_status(new_fill)

    conn.execute(
        """
        UPDATE bins
        SET fill_level = ?, type = ?, status = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
        """,
        (new_fill, new_type, new_status, row["id"]),
    )
    conn.commit()
    updated = conn.execute("SELECT * FROM bins WHERE id = ?", (row["id"],)).fetchone()
    conn.close()
    return jsonify(dict(updated)), 200