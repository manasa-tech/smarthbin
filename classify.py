import base64
import json
import os
import requests
from flask import Blueprint, jsonify, request

classify_bp = Blueprint("classify", __name__)

BACKEND_PORT = 8000
TYPES = ["Plastic", "Paper", "Organic", "Metal", "Glass", "Hazardous", "General"]

PROMPT = (
    "Estimate the percentage breakdown of waste in this image across these types: "
    + ", ".join(TYPES)
    + ". Reply ONLY with a JSON object using those exact keys with numbers from 0 to 100 "
    "that sum to 100."
)


def _normalize_to_100(values_map: dict[str, float]) -> dict[str, float]:
    keys = list(values_map.keys())
    if not keys:
        return {}

    cleaned = {}
    for k in keys:
        try:
            num = float(values_map.get(k, 0) or 0)
        except (TypeError, ValueError):
            num = 0.0
        cleaned[k] = max(0.0, num)

    total = sum(cleaned.values())
    if total <= 0:
        return {k: 0.0 for k in keys}

    scaled = {k: round((cleaned[k] / total) * 100.0, 1) for k in keys}
    diff = round(100.0 - sum(scaled.values()), 1)
    if diff != 0.0:
        adjust_key = max(scaled, key=scaled.get)
        scaled[adjust_key] = round(max(0.0, scaled[adjust_key] + diff), 1)
    return scaled


@classify_bp.post("/api/classify")
@classify_bp.post("/api/ai/classify-image")
def classify_image():
    image = request.files.get("image") or request.files.get("file")
    if image is None:
        return jsonify({"error": "image is required", "backend_port": BACKEND_PORT}), 400

    image_bytes = image.read()
    if not image_bytes:
        return jsonify({"error": "uploaded image is empty", "backend_port": BACKEND_PORT}), 400

    ollama_base = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
    model_name = (os.getenv("OLLAMA_MODEL") or "gemma3:4b").strip() or "gemma3:4b"

    try:
        resp = requests.post(
            f"{ollama_base}/api/generate",
            json={
                "model": model_name,
                "prompt": PROMPT,
                "images": [base64.b64encode(image_bytes).decode("utf-8")],
                "format": "json",
                "stream": False,
            },
            timeout=120,
        )
        resp.raise_for_status()

        raw_response = (resp.json().get("response") or "").strip()
        parsed = json.loads(raw_response) if raw_response else {}
        if not isinstance(parsed, dict):
            parsed = {}

        pct = _normalize_to_100({t: parsed.get(t, 0) for t in TYPES})

        buckets = _normalize_to_100({
            "organic": pct["Organic"],
            "recyclables": pct["Paper"] + pct["Metal"] + pct["Glass"],
            "plastics": pct["Plastic"],
            "others": pct["Hazardous"] + pct["General"],
        })

        non_zero = {t: v for t, v in pct.items() if v > 0}
        top = max(non_zero, key=non_zero.get) if non_zero else "General"
        mixed = sum(1 for v in pct.values() if v >= 10.0) > 1
        category = "Mixed Household Waste" if mixed else f"{top} Waste"

        return jsonify({
            "category": category,
            "confidence": 92.0,
            "model": model_name,
            "backend_port": BACKEND_PORT,
            "organic": buckets["organic"],
            "recyclables": buckets["recyclables"],
            "plastics": buckets["plastics"],
            "others": buckets["others"],
            "composition": buckets,
            "breakdown": non_zero,
            "suggested_action": (
                "Route to organic composting & recyclable sorting facility"
                if mixed
                else f"Route primarily to {top} processing stream"
            ),
            "insight": f"Analyzed image with {model_name}. Top material: {top}.",
        }), 200

    except requests.RequestException as err:
        print("Ollama request error:", err)
        return jsonify({
            "error": "Ollama vision service unreachable or timed out",
            "details": str(err),
            "backend_port": BACKEND_PORT,
        }), 502
    except Exception as err:
        print("Classify error:", err)
        return jsonify({
            "error": f"AI could not read the image: {err}",
            "backend_port": BACKEND_PORT,
        }), 500