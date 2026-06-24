import sqlite3

from flask import Blueprint, current_app, jsonify, request

from .db import create_scan, delete_scan, get_scan, list_scans
from .validation import ValidationError, validate_scan_payload


api = Blueprint("api", __name__, url_prefix="/api")


def error_response(code, message, status, details=None):
    return jsonify(error={"code": code, "message": message, "details": details or {}}), status


def allowed_hosts():
    return [item.strip() for item in current_app.config["ALLOWED_TARGET_HOSTS"].split(",") if item.strip()]


@api.get("/health")
def health():
    try:
        with sqlite3.connect(current_app.config["DATABASE"]) as connection:
            connection.execute("SELECT 1").fetchone()
        return jsonify(status="ok", database="ok")
    except sqlite3.Error:
        return error_response("database_unavailable", "The scan database is unavailable.", 503)


@api.post("/scans")
def create_scan_route():
    try:
        payload = validate_scan_payload(request.get_json(), allowed_hosts())
    except ValidationError as error:
        return error_response(error.code, error.message, 400, error.details)
    cookies = payload.pop("cookies")
    scan = create_scan(current_app.config["DATABASE"], payload)
    current_app.extensions["scan_executor"].submit(scan["id"], cookies)
    return jsonify(scan), 202


@api.get("/scans")
def list_scans_route():
    raw_limit = request.args.get("limit", "50")
    try:
        limit = int(raw_limit)
    except ValueError:
        return error_response("invalid_limit", "limit must be an integer between 1 and 100.", 400)
    if not 1 <= limit <= 100:
        return error_response("invalid_limit", "limit must be an integer between 1 and 100.", 400)
    return jsonify(list_scans(current_app.config["DATABASE"], limit))


@api.get("/scans/<scan_id>")
def get_scan_route(scan_id):
    scan = get_scan(current_app.config["DATABASE"], scan_id)
    if scan is None:
        return error_response("scan_not_found", "The requested scan does not exist.", 404)
    return jsonify(scan)


@api.delete("/scans/<scan_id>")
def delete_scan_route(scan_id):
    scan = get_scan(current_app.config["DATABASE"], scan_id)
    if scan is None:
        return error_response("scan_not_found", "The requested scan does not exist.", 404)
    if scan["status"] in {"queued", "running"}:
        return error_response("scan_in_progress", "A queued or running scan cannot be deleted.", 409)
    delete_scan(current_app.config["DATABASE"], scan_id)
    return "", 204

