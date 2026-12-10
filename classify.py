import base64
import json
import os

import requests
from flask import Blueprint, jsonify, request

classify_bp = Blueprint("classify", __name__)

TYPES = ["Plastic", "Paper", "Organic", "Metal", "Glass", "Hazardous", "General"]

PROMPT = (
    "Estimate how much of the waste in this image belongs to each type. "
    "Reply only in JSON, using these keys with numbers from 0 to 100 that add up to 100: "
    + ", ".join(TYPES)
)


@classify_bp.post("/api/ai/classify-image")
def classify_image():
    image = request.files.get("image")
    if image is None:
        return jsonify({"error": "image is required"}), 400

    try:
        resp = requests.post(
            os.getenv("OLLAMA_URL", "http://localhost:11434") + "/api/generate",
            json={
                "model": "gemma3:4b",
                "prompt": PROMPT,
                "images": [base64.b64encode(image.read()).decode()],
                "format": "json",
                "stream": False,
            },
            timeout=300,
        )
        resp.raise_for_status()
        data = json.loads(resp.json()["response"])
        values = {t: max(float(data.get(t, 0)), 0) for t in TYPES}
        total = sum(values.values())
        breakdown = {t: round(v * 100 / total) for t, v in values.items() if v > 0}
        top = max(breakdown, key=breakdown.get)
    except Exception as error:
        print("Classify error:", error)
        return jsonify({"error": "AI could not read the image"}), 503

    mixed = sum(v >= 10 for v in breakdown.values()) > 1
    return jsonify({"category": "Mixed" if mixed else top, "breakdown": breakdown})