import json
import requests
from flask import Blueprint, jsonify, request
from config import Config

ai_bp = Blueprint("ai", __name__)


@ai_bp.post("/api/ai/chat")
def ai_chat():
    body = request.get_json(silent=True) or {}
    message = (body.get("message") or "").strip()
    history = body.get("history") or []

    if not message:
        return jsonify({"error": "message is required"}), 400

    clean_history = [
        {"role": item.get("role", "user"), "content": str(item.get("content", ""))}
        for item in history
        if isinstance(item, dict) and item.get("content")
    ]

    messages = [
        {
            "role": "system",
            "content": "You are Smartbin AI, a helpful assistant for smart waste monitoring, bin fill alerts, collection routes, and waste sorting.",
        },
        *clean_history,
        {"role": "user", "content": message},
    ]

    try:
        res = requests.post(
            f"{Config.OLLAMA_URL}/api/chat",
            json={"model": Config.OLLAMA_MODEL, "messages": messages, "stream": False},
            timeout=90,
        )
        res.raise_for_status()
        data = res.json()
        reply = (data.get("message") or {}).get("content", "")
        return jsonify({"reply": reply, "model": Config.OLLAMA_MODEL})
    except requests.RequestException as exc:
        return jsonify({"error": f"Failed to reach Ollama: {exc}"}), 502


@ai_bp.post("/api/ai/classify-waste")
def classify_waste():
    body = request.get_json(silent=True) or {}
    item_description = (body.get("itemDescription") or "").strip()
    bin_fill_level = body.get("binFillLevel")

    if not item_description:
        return jsonify({"error": "itemDescription is required"}), 400

    prompt = (
        f'Classify this waste item for a Smartbin system: "{item_description}". '
        f"Current bin fill level: {bin_fill_level if bin_fill_level is not None else 'unknown'}%. "
        'Respond strictly as JSON with keys: "category" (Recyclable, Organic, E-Waste, Hazardous, General), '
        '"confidence" (0-100), "binAction", and "tip".'
    )

    try:
        res = requests.post(
            f"{Config.OLLAMA_URL}/api/generate",
            json={
                "model": Config.OLLAMA_MODEL,
                "prompt": prompt,
                "format": "json",
                "stream": False,
            },
            timeout=90,
        )
        res.raise_for_status()
        raw_response = res.json().get("response", "{}")
        parsed = json.loads(raw_response)
        return jsonify({"result": parsed, "model": Config.OLLAMA_MODEL})
    except (requests.RequestException, json.JSONDecodeError) as exc:
        return jsonify({"error": f"Waste classification failed: {exc}"}), 502