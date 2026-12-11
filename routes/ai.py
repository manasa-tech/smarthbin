import json
import math
import sqlite3
import requests
from flask import Blueprint, jsonify, request
from config import Config

ai_bp = Blueprint("ai", __name__)

DEPOTS = {
    "Main Depot": (12.9716, 77.5946),
    "North Hub": (13.0285, 77.5890),
    "South Transfer": (12.9165, 77.6101),
}

ROUTE_COLORS = ["green", "blue", "orange", "purple"]


def _get_live_bins():
    db_path = getattr(Config, "DATABASE_PATH", "smartbin.db")
    try:
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        rows = conn.execute("SELECT * FROM bins").fetchall()
        conn.close()
        return [dict(r) for r in rows]
    except Exception:
        return []


def _haversine_km(lat1, lon1, lat2, lon2):
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


@ai_bp.route("/api/routes/optimize", methods=["GET", "POST"])
def optimize_routes():
    payload = request.get_json(silent=True) or {}
    objective = payload.get("objective", "Minimize Distance (Default)")
    num_routes = max(1, min(int(payload.get("num_routes", 3)), 6))
    truck_capacity = max(1, int(payload.get("truck_capacity", 10)))
    start_location = payload.get("start_location", "Main Depot")
    use_llm_summary = bool(payload.get("use_llm_summary", False))

    bins = payload.get("bins") or _get_live_bins()
    depot_lat, depot_lng = DEPOTS.get(start_location, DEPOTS["Main Depot"])

    # Filter bins needing collection (>= 50% fill or overflowing)
    candidates = []
    for idx, b in enumerate(bins):
        fill = float(b.get("fill_level", b.get("fill", 0)))
        if fill < 50 and "All" not in objective:
            continue
        lat = float(b.get("lat", depot_lat + (idx % 5 - 2) * 0.012))
        lng = float(b.get("lng", depot_lng + (idx // 5 - 1) * 0.015))
        candidates.append({
            "id": b.get("id", f"BIN-{idx + 1:02d}"),
            "zone": b.get("zone", b.get("location", "Sector")),
            "fill_level": fill,
            "type": b.get("type", "Mixed"),
            "lat": lat,
            "lng": lng,
        })

    # Prioritize overflowing (>=90%) first if urgency-focused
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
            # Score next stop by distance (and fill urgency)
            def stop_cost(item):
                d = _haversine_km(cur_lat, cur_lng, item["lat"], item["lng"])
                urgency_bonus = (item["fill_level"] / 100.0) * 1.5
                return d - urgency_bonus if "Distance" not in objective else d

            best_idx = min(range(len(unvisited)), key=lambda i: stop_cost(unvisited[i]))
            nxt = unvisited.pop(best_idx)
            leg_km = _haversine_km(cur_lat, cur_lng, nxt["lat"], nxt["lng"])
            route_dist += leg_km
            cur_lat, cur_lng = nxt["lat"], nxt["lng"]
            assigned.append(nxt)

        # Return to depot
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
            ollama_base = str(getattr(Config, "OLLAMA_URL", "http://127.0.0.1:11434")).rstrip("/")
            model_name = getattr(Config, "OLLAMA_MODEL", None) or "gemma3:4b"
            res = requests.post(
                f"{ollama_base}/api/generate",
                json={
                    "model": model_name,
                    "prompt": (
                        f"Give a 1-sentence dispatcher insight for these waste routes: "
                        f"{json.dumps(summary)}, routes={json.dumps(routes)}."
                    ),
                    "stream": False,
                },
                timeout=30,
            )
            if res.ok:
                ai_insight = res.json().get("response", ai_insight).strip()
        except Exception:
            pass

    return jsonify({
        "routes": routes,
        "summary": summary,
        "ai_insight": ai_insight,
    }), 200