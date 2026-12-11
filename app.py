import json
import math
import os
from datetime import datetime, timezone
from uuid import uuid4

import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

load_dotenv()

from classify import classify_bp

SAMPLE_BINS = [
    {
        "id": "BIN-BLR-01",
        "bin_id": "BIN-BLR-01",
        "location": "West Bengaluru Hub",
        "zone": "Main Gate",
        "lat": 12.9784,
        "lng": 77.5522,
        "type": "Mixed",
        "wasteType": "Mixed / General",
        "fill_level": 85,
        "fillLevel": 85,
        "status": "Nearly Full",
    },
    {
        "id": "BIN-BLR-02",
        "bin_id": "BIN-BLR-02",
        "location": "Central Bengaluru Station",
        "zone": "Cafeteria Block",
        "lat": 12.9825,
        "lng": 77.5850,
        "type": "Organic",
        "wasteType": "Organic / Wet",
        "fill_level": 40,
        "fillLevel": 40,
        "status": "Normal",
    },
    {
        "id": "BIN-BLR-03",
        "bin_id": "BIN-BLR-03",
        "location": "East Bengaluru Tech Corridor",
        "zone": "Library Plaza",
        "lat": 12.9760,
        "lng": 77.6180,
        "type": "Recyclable",
        "wasteType": "Recyclable / Dry",
        "fill_level": 95,
        "fillLevel": 95,
        "status": "Overflowing",
    },
]

DEPOTS = {
    "Main Depot": (12.9716, 77.5946),
    "North Hub": (13.0285, 77.5890),
    "South Transfer": (12.9165, 77.6101),
}

ROUTE_COLORS = ["green", "blue", "orange", "purple"]


def compute_status(fill_level: float) -> str:
    if fill_level >= 90:
        return "Overflowing"
    if fill_level >= 70:
        return "Nearly Full"
    return "Normal"


def _normalize_bin(b: dict) -> dict:
    raw_fill = b.get("fill_level") if b.get("fill_level") is not None else b.get("fillLevel", 0)
    fill = max(0, min(100, int(round(float(raw_fill)))))
    bin_code = str(b.get("bin_id") or b.get("id") or "BIN-00")
    loc = str(b.get("location") or b.get("zone") or "Bengaluru")
    b_type = str(b.get("type") or b.get("wasteType") or "Mixed")
    return {
        **b,
        "id": str(b.get("id") or bin_code),
        "bin_id": bin_code,
        "location": loc,
        "zone": str(b.get("zone") or loc),
        "lat": float(b.get("lat", 12.9716)),
        "lng": float(b.get("lng", 77.5946)),
        "type": b_type,
        "wasteType": str(b.get("wasteType") or b_type),
        "fill_level": fill,
        "fillLevel": fill,
        "status": str(b.get("status") or compute_status(fill)),
    }


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def init_db(app: Flask):
    mongo_uri = os.getenv("MONGO_URI", "").strip()
    db_name = os.getenv("MONGO_DB_NAME", "smartbin_db").strip() or "smartbin_db"

    app.config["DB_CLIENT"] = None
    app.config["DB"] = None
    app.config["MONGODB_CONNECTED"] = False
    app.config["MEMORY_BINS"] = [_normalize_bin(b) for b in SAMPLE_BINS]
    app.config["MEMORY_REPORTS"] = []

    if not mongo_uri:
        return

    try:
        from pymongo import MongoClient

        client = MongoClient(mongo_uri, serverSelectionTimeoutMS=2500)
        client.admin.command("ping")
        app.config["DB_CLIENT"] = client
        app.config["DB"] = client[db_name]
        app.config["MONGODB_CONNECTED"] = True
    except Exception:
        app.config["DB_CLIENT"] = None
        app.config["DB"] = None
        app.config["MONGODB_CONNECTED"] = False


def _get_all_bins(app: Flask) -> list[dict]:
    if app.config["MONGODB_CONNECTED"] and app.config["DB"] is not None:
        docs = list(app.config["DB"].bins.find({}, {"_id": 0}))
        if docs:
            return [_normalize_bin(d) for d in docs]
    return [_normalize_bin(b) for b in app.config["MEMORY_BINS"]]


def _fallback_chat_reply(message: str) -> str:
    text = message.lower()
    if any(k in text for k in ["plastic", "bottle", "paper", "cardboard", "can", "metal", "glass"]):
        return (
            "Dry / Recyclable items (clean plastics, paper, cardboard, glass, and metal) go into the "
            "Recyclable / Dry bin. Rinse containers and keep them free of food grease."
        )
    if any(k in text for k in ["food", "peel", "leftover", "organic", "wet", "garden"]):
        return (
            "Organic / Wet waste (food scraps, fruit/vegetable peels, coffee grounds, and yard waste) "
            "belongs in the Organic / Wet bin for composting."
        )
    if any(k in text for k in ["full", "overflow", "alert", "route", "collect"]):
        return (
            "Bins at 90% or higher are marked Overflowing and need priority collection, while bins from 70% to 89% "
            "are marked Nearly Full so collection routes can be planned ahead."
        )
    return (
        "I can help you separate wet (organic) and dry (recyclable) waste, check bin fill levels, "
        "and plan collection actions. Ask about a specific waste item or bin zone!"
    )


def _query_ollama(app: Flask, user_msg: str) -> tuple[str, str]:
    prompt = (
        "You are SmartBin AI Assistant for an automated smart waste management system. "
        "Give a clear, concise, practical answer about waste segregation, recycling, bin fill alerts, "
        "or collection routes.\n\n"
        f"User: {user_msg}\n"
        "Assistant:"
    )
    try:
        resp = requests.post(
            f"{app.config['OLLAMA_URL']}/api/generate",
            json={
                "model": app.config["OLLAMA_MODEL"],
                "prompt": prompt,
                "stream": False,
            },
            timeout=30,
        )
        resp.raise_for_status()
        reply = resp.json().get("response", "").strip()
        if reply:
            return reply, "ollama"
    except Exception:
        pass

    return _fallback_chat_reply(user_msg), "fallback"


def create_app() -> Flask:
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    app.register_blueprint(classify_bp)

    app.config["OLLAMA_URL"] = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
    app.config["OLLAMA_MODEL"] = os.getenv("OLLAMA_MODEL", "gemma3:4b").strip() or "gemma3:4b"

    init_db(app)

    @app.get("/api/health")
    def health():
        return jsonify({
            "status": "ok",
            "service": "smartbin-ai-backend",
            "ollama_url": app.config["OLLAMA_URL"],
            "ollama_model": app.config["OLLAMA_MODEL"],
            "mongodb_connected": app.config["MONGODB_CONNECTED"],
        }), 200

    @app.get("/api/bins")
    def get_bins():
        bins = _get_all_bins(app)
        source = "mongodb" if app.config["MONGODB_CONNECTED"] else "fallback"
        return jsonify({"bins": bins, "source": source}), 200

    @app.route("/api/bins/<bin_id>/fill", methods=["PATCH", "POST"])
    def update_bin_fill(bin_id: str):
        payload = request.get_json(silent=True) or {}
        if "fillLevel" not in payload and "fill_level" not in payload and "delta" not in payload:
            return jsonify({"error": "fillLevel, fill_level, or delta is required"}), 400

        current_bins = _get_all_bins(app)
        target = next(
            (b for b in current_bins if b["id"] == bin_id or b["bin_id"] == bin_id),
            None,
        )
        if not target:
            return jsonify({"error": f"Bin '{bin_id}' not found"}), 404

        try:
            if "fillLevel" in payload or "fill_level" in payload:
                raw_val = payload.get("fillLevel", payload.get("fill_level"))
                fill_level = int(round(float(raw_val)))
            else:
                fill_level = int(round(float(target["fill_level"]) + float(payload["delta"])))
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid numeric fill value"}), 400

        fill_level = max(0, min(100, fill_level))
        new_status = compute_status(fill_level)
        new_type = str(payload.get("type") or payload.get("category") or target["type"]).strip() or target["type"]

        updated_bin = _normalize_bin({
            **target,
            "fill_level": fill_level,
            "fillLevel": fill_level,
            "status": new_status,
            "type": new_type,
            "wasteType": new_type,
        })

        if app.config["MONGODB_CONNECTED"] and app.config["DB"] is not None:
            app.config["DB"].bins.update_one(
                {"$or": [{"id": bin_id}, {"bin_id": bin_id}]},
                {"$set": updated_bin},
                upsert=True,
            )
            return jsonify({"bin": updated_bin, **updated_bin, "source": "mongodb"}), 200

        for idx, b in enumerate(app.config["MEMORY_BINS"]):
            if b["id"] == target["id"] or b["bin_id"] == target["bin_id"]:
                app.config["MEMORY_BINS"][idx] = updated_bin
                break

        return jsonify({"bin": updated_bin, **updated_bin, "source": "fallback"}), 200

    @app.get("/api/reports")
    def get_reports():
        if app.config["MONGODB_CONNECTED"] and app.config["DB"] is not None:
            docs = list(app.config["DB"].reports.find({}, {"_id": 0}))
            return jsonify({"reports": docs, "source": "mongodb"}), 200

        return jsonify({
            "reports": app.config["MEMORY_REPORTS"],
            "source": "memory",
        }), 200

    @app.post("/api/reports")
    def create_report():
        payload = request.get_json(silent=True) or {}
        location = str(payload.get("location") or payload.get("binId") or "").strip()
        issue = str(
            payload.get("issue")
            or payload.get("description")
            or payload.get("issueType")
            or ""
        ).strip()
        category = str(payload.get("category") or payload.get("issueType") or "Mixed Waste").strip() or "Mixed Waste"

        if not location:
            return jsonify({"error": "location or binId is required"}), 400

        report = {
            "id": uuid4().hex[:8],
            "location": location,
            "binId": payload.get("binId") or location,
            "issue": issue or "Roadside waste pile reported by citizen",
            "issueType": payload.get("issueType") or category,
            "description": issue or "Roadside waste pile reported by citizen",
            "category": category,
            "status": "Open",
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }

        if app.config["MONGODB_CONNECTED"] and app.config["DB"] is not None:
            app.config["DB"].reports.insert_one(dict(report))
            return jsonify({"report": report, **report, "source": "mongodb"}), 201

        app.config["MEMORY_REPORTS"].insert(0, report)
        return jsonify({"report": report, **report, "source": "memory"}), 201

    @app.route("/api/routes/optimize", methods=["GET", "POST"])
    def optimize_routes():
        payload = request.get_json(silent=True) or {}
        objective = str(payload.get("objective", "Minimize Distance (Default)"))
        num_routes = max(1, min(int(payload.get("num_routes", 3)), 6))
        truck_capacity = max(1, int(payload.get("truck_capacity", 10)))
        start_location = str(payload.get("start_location", "Main Depot"))
        use_llm_summary = bool(payload.get("use_llm_summary", False))

        raw_bins = payload.get("bins") or _get_all_bins(app)
        depot_lat, depot_lng = DEPOTS.get(start_location, DEPOTS["Main Depot"])

        candidates = []
        for idx, b in enumerate(raw_bins):
            norm = _normalize_bin(b)
            if norm["fill_level"] < 50 and "All" not in objective:
                continue
            candidates.append({
                "id": norm["bin_id"],
                "zone": norm["location"],
                "fill_level": norm["fill_level"],
                "type": norm["type"],
                "lat": norm["lat"] or depot_lat + (idx % 4) * 0.01,
                "lng": norm["lng"] or depot_lng + (idx % 3) * 0.01,
            })

        if "Urgent" in objective or "Overflow" in objective:
            candidates.sort(key=lambda x: -x["fill_level"])

        unvisited = candidates[: num_routes * truck_capacity]
        routes = []
        total_distance = 0.0
        total_bins = 0

        for r_idx in range(num_routes):
            cur_lat, cur_lng = depot_lat, depot_lng
            assigned = []
            route_dist = 0.0

            while unvisited and len(assigned) < truck_capacity:
                def cost(item):
                    d = _haversine_km(cur_lat, cur_lng, item["lat"], item["lng"])
                    bonus = (item["fill_level"] / 100.0) * 1.5
                    return d - bonus if "Distance" not in objective else d

                best_i = min(range(len(unvisited)), key=lambda i: cost(unvisited[i]))
                nxt = unvisited.pop(best_i)
                route_dist += _haversine_km(cur_lat, cur_lng, nxt["lat"], nxt["lng"])
                cur_lat, cur_lng = nxt["lat"], nxt["lng"]
                assigned.append(nxt)

            if assigned:
                route_dist += _haversine_km(cur_lat, cur_lng, depot_lat, depot_lng)

            route_dist = round(route_dist, 1)
            est_mins = int(round(route_dist * 3.6 + len(assigned) * 3))
            total_distance += route_dist
            total_bins += len(assigned)

            routes.append({
                "id": r_idx + 1,
                "name": f"Route {r_idx + 1}",
                "color": ROUTE_COLORS[r_idx % len(ROUTE_COLORS)],
                "bin_ids": [b["id"] for b in assigned],
                "stops": assigned,
                "bins_count": len(assigned),
                "distance_km": route_dist,
                "estimated_mins": est_mins,
            })

        total_distance = round(total_distance, 1)
        total_mins = sum(r["estimated_mins"] for r in routes)
        hours, mins = divmod(total_mins, 60)
        fuel_liters = round(total_distance * 0.16, 1)

        summary = {
            "total_routes": num_routes,
            "bins_collected": total_bins,
            "total_distance_km": total_distance,
            "estimated_duration": f"{hours}h {mins}m" if hours else f"{mins}m",
            "estimated_fuel_liters": fuel_liters,
        }

        ai_insight = (
            f"Optimized {total_bins} priority bins across {num_routes} routes from {start_location} "
            f"({total_distance} km total, ~{fuel_liters} L fuel)."
        )

        if use_llm_summary and total_bins > 0:
            try:
                resp = requests.post(
                    f"{app.config['OLLAMA_URL']}/api/generate",
                    json={
                        "model": app.config["OLLAMA_MODEL"],
                        "prompt": (
                            "Give a concise 1-sentence dispatcher insight for these waste routes: "
                            f"{json.dumps(summary)}, routes={json.dumps(routes)}."
                        ),
                        "stream": False,
                    },
                    timeout=30,
                )
                if resp.ok:
                    ai_insight = resp.json().get("response", ai_insight).strip()
            except Exception:
                pass

        return jsonify({
            "routes": routes,
            "summary": summary,
            "ai_insight": ai_insight,
        }), 200

    @app.post("/api/ai/chat")
    def chat():
        payload = request.get_json(silent=True) or {}
        user_msg = str(
            payload.get("message")
            or payload.get("prompt")
            or payload.get("query")
            or ""
        ).strip()

        if not user_msg:
            return jsonify({"error": "message is required"}), 400

        reply, source = _query_ollama(app, user_msg)
        return jsonify({
            "reply": reply,
            "response": reply,
            "message": reply,
            "source": source,
            "model": app.config["OLLAMA_MODEL"],
        }), 200

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "8000")), debug=True)