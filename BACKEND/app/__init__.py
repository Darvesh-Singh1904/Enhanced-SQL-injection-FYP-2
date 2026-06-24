import os

from flask import Flask, jsonify
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from .db import init_database, mark_interrupted_scans
from .executor import ScanExecutor
from .routes import api


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_mapping(
        DATABASE=os.getenv(
            "DATABASE_PATH",
            os.path.join(app.instance_path, "sqlshield.sqlite3"),
        ),
        CORS_ORIGINS=os.getenv("CORS_ORIGINS", "http://localhost:5173"),
        ALLOWED_TARGET_HOSTS=os.getenv("ALLOWED_TARGET_HOSTS", ""),
        MAX_RESPONSE_BYTES=int(os.getenv("MAX_RESPONSE_BYTES", "1048576")),
        MAX_REDIRECTS=int(os.getenv("MAX_REDIRECTS", "3")),
        SCAN_WORKERS=int(os.getenv("SCAN_WORKERS", "2")),
    )
    if test_config:
        app.config.update(test_config)

    os.makedirs(os.path.dirname(os.path.abspath(app.config["DATABASE"])), exist_ok=True)
    init_database(app.config["DATABASE"])
    mark_interrupted_scans(app.config["DATABASE"])

    origins = [item.strip() for item in app.config["CORS_ORIGINS"].split(",") if item.strip()]
    CORS(app, resources={r"/api/*": {"origins": origins}})

    app.register_blueprint(api)
    app.extensions["scan_executor"] = ScanExecutor(app)

    @app.errorhandler(HTTPException)
    def handle_http_error(error):
        return jsonify(
            error={
                "code": error.name.lower().replace(" ", "_"),
                "message": error.description,
                "details": {},
            }
        ), error.code

    @app.errorhandler(Exception)
    def handle_unexpected_error(error):
        app.logger.exception("Unhandled API error", exc_info=error)
        return jsonify(
            error={
                "code": "internal_error",
                "message": "An unexpected backend error occurred.",
                "details": {},
            }
        ), 500

    return app

