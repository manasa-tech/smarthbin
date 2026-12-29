import os
from dotenv import load_dotenv

load_dotenv()

from app import app

if __name__ == "__main__":
    port = 8000
    os.environ["OLLAMA_MODEL"] = os.getenv("OLLAMA_MODEL", "gemma3:4b").strip() or "gemma3:4b"
    os.environ["OLLAMA_URL"] = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
    print(f"Starting SmartBin backend on http://127.0.0.1:{port} using {os.environ['OLLAMA_MODEL']}")
    app.run(host="0.0.0.0", port=port, debug=True)
