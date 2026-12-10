from classify import classify_bp
from flask import Flask
from flask_cors import CORS
from config import Config
from routes import ai_bp, bins_bp, health_bp, reports_bp


def create_app() -> Flask:
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": Config.CLIENT_ORIGIN}})

    app.register_blueprint(classify_bp)
    app.register_blueprint(health_bp)
    app.register_blueprint(bins_bp)
    app.register_blueprint(reports_bp)
    app.register_blueprint(ai_bp)

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000, debug=True)