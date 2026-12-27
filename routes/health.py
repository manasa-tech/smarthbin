from flask import Blueprint, jsonify
from config import Config
from db import get_db

health_bp = Blueprint("health", __name__)


@health_bp.get("/api/health")
def health_check():
    db = get_db()
    db_ok = False
    if db is not None:
        try:
            db.command("ping")
            db_ok = True
        except Exception:
            db_ok = False

    return jsonify(
        {
            "status": "ok",
            "service": "smartbin-backend",
            "ollama_url": Config.OLLAMA_URL,
            "ollama_model": Config.OLLAMA_MODEL,
            "mongodb_connected": db_ok,
        }
    )