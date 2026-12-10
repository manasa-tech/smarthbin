import os
from datetime import datetime, timezone
from uuid import uuid4

import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

load_dotenv()

SAMPLE_BINS = [
    {
        "id": "BIN-01",
        "zone": "Main Gate",
        "wasteType": "Mixed / General",
        "fillLevel": 85,
        "status": "NEAR_FULL",
    },
    {
        "id": "BIN-02",
        "zone": "Cafeteria Block",
        "wasteType": "Organic / Wet",
        "fillLevel": 40,
        "status": "OK",
    },
    {
        "id": "BIN-03",
        "zone": "Library Plaza",
        "wasteType": "Recyclable / Dry",
        "fillLevel": 95,
        "status": "FULL",
    },
]


def compute_status(fill_level: int) -> str:
    if fill_level >= 90:
        return "FULL"
    if fill_level >= 75:
        return "NEAR_FULL"
    return "OK"


def init_db(app: Flask):
    mongo_uri = os.getenv("MONGO_URI", "").strip()
    db_name = os.getenv("MONGO_DB_NAME", "smartbin_db").strip() or "smartbin_db"

    app.config["DB_CLIENT"] = None
    app.config["DB"] = None
    app.config["MONGODB_CONNECTED"] = False
    app.config["MEMORY_BINS"] = [dict(b) for b in SAMPLE_BINS]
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
            "Bins at 90% or higher are marked FULL and need priority collection, while bins from 75% to 89% "
            "are marked NEAR_FULL so collection routes can be planned ahead."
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

    app.config["OLLAMA_URL"] = os.getenv("OLLAMA_URL", "http://localhost:11434").rstrip("/")
    app.config["OLLAMA_MODEL"] = os.getenv("OLLAMA_MODEL", "llama3.2").strip() or "llama3.2"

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
        if app.config["MONGODB_CONNECTED"] and app.config["DB"] is not None:
            docs = list(app.config["DB"].bins.find({}, {"_id": 0}))
            return jsonify({"bins": docs, "source": "mongodb"}), 200

        return jsonify({
            "bins": app.config["MEMORY_BINS"],
            "source": "fallback",
        }), 200

    @app.patch("/api/bins/<bin_id>/fill")
    def update_bin_fill(bin_id: str):
        payload = request.get_json(silent=True) or {}
        if "fillLevel" not in payload:
            return jsonify({"error": "fillLevel is required"}), 400

        try:
            fill_level = int(payload["fillLevel"])
        except (TypeError, ValueError):
            return jsonify({"error": "fillLevel must be an integer between 0 and 100"}), 400

        if not (0 <= fill_level <= 100):
            return jsonify({"error": "fillLevel must be between 0 and 100"}), 400

        new_status = compute_status(fill_level)

        if app.config["MONGODB_CONNECTED"] and app.config["DB"] is not None:
            res = app.config["DB"].bins.find_one_and_update(
                {"id": bin_id},
                {"$set": {"fillLevel": fill_level, "status": new_status}},
                projection={"_id": 0},
                return_document=True,
            )
            if not res:
                return jsonify({"error": f"Bin '{bin_id}' not found"}), 404
            return jsonify({"bin": res, "source": "mongodb"}), 200

        for b in app.config["MEMORY_BINS"]:
            if b["id"] == bin_id:
                b["fillLevel"] = fill_level
                b["status"] = new_status
                return jsonify({"bin": b, "source": "fallback"}), 200

        return jsonify({"error": f"Bin '{bin_id}' not found"}), 404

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
        bin_id = str(payload.get("binId", "")).strip()
        issue_type = str(payload.get("issueType", "")).strip()
        description = str(payload.get("description", "")).strip()

        if not bin_id or not issue_type:
            return jsonify({"error": "binId and issueType are required"}), 400

        report = {
            "id": uuid4().hex[:8],
            "binId": bin_id,
            "issueType": issue_type,
            "description": description,
            "status": "OPEN",
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }

        if app.config["MONGODB_CONNECTED"] and app.config["DB"] is not None:
            app.config["DB"].reports.insert_one(dict(report))
            return jsonify({"report": report, "source": "mongodb"}), 201

        app.config["MEMORY_REPORTS"].append(report)
        return jsonify({"report": report, "source": "memory"}), 201

    @app.post("/api/ai/chat")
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