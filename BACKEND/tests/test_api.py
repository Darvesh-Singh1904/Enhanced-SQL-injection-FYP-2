from app.db import get_scan, update_scan


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.get_json() == {"database": "ok", "status": "ok"}


def test_create_list_get_and_delete_scan(app, client, valid_payload):
    created = client.post("/api/scans", json=valid_payload)
    assert created.status_code == 202
    scan = created.get_json()
    assert scan["id"] == "SCAN-000001"
    assert scan["status"] == "queued"
    assert "cookies" not in scan

    listed = client.get("/api/scans?limit=50")
    assert listed.status_code == 200
    assert listed.get_json()[0]["id"] == scan["id"]

    fetched = client.get(f"/api/scans/{scan['id']}")
    assert fetched.status_code == 200

    conflict = client.delete(f"/api/scans/{scan['id']}")
    assert conflict.status_code == 409
    update_scan(app.config["DATABASE"], scan["id"], status="completed")
    assert client.delete(f"/api/scans/{scan['id']}").status_code == 204
    assert client.get(f"/api/scans/{scan['id']}").status_code == 404


def test_validation_and_json_errors(client, valid_payload):
    invalid = client.post("/api/scans", json={**valid_payload, "target_url": "https://8.8.8.8/?id=1"})
    assert invalid.status_code == 400
    assert invalid.get_json()["error"]["code"] == "target_not_allowed"

    malformed = client.post("/api/scans", data="{", content_type="application/json")
    assert malformed.status_code == 400
    assert set(malformed.get_json()["error"]) == {"code", "message", "details"}


def test_missing_scan_and_invalid_limit(client):
    assert client.get("/api/scans/SCAN-999999").status_code == 404
    response = client.get("/api/scans?limit=many")
    assert response.status_code == 400
    assert response.get_json()["error"]["code"] == "invalid_limit"


def test_health_database_error(app, client, tmp_path):
    app.config["DATABASE"] = str(tmp_path)
    response = client.get("/api/health")
    assert response.status_code == 503
    assert response.get_json()["error"]["code"] == "database_unavailable"
