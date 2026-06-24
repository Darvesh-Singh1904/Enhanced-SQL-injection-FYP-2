import requests
from urllib.parse import parse_qs, urlsplit

from app.analysis import ResponseSnapshot
from app.db import create_scan, get_scan
from app.scanner import execute_scan, safe_get


class TimeoutSession:
    def get(self, *args, **kwargs):
        raise requests.Timeout()


def test_safe_get_surfaces_timeout():
    try:
        safe_get(TimeoutSession(), "http://localhost/?id=1", 1, [], 0, 1024)
        assert False, "safe_get should raise"
    except RuntimeError as error:
        assert "timed out" in str(error)


def test_baseline_connection_error_marks_scan_error(app, monkeypatch):
    scan = create_scan(
        app.config["DATABASE"],
        {
            "target_url": "http://dvwa.test/?id=1",
            "parameter_name": "id",
            "detection_methods": ["boolean", "error", "response"],
            "timeout": 1,
            "retry_count": 0,
            "validation_threshold": 70,
        },
    )

    def fail(*_args, **_kwargs):
        from app.scanner import ScanRequestError

        raise ScanRequestError("Could not connect to the target.")

    monkeypatch.setattr("app.scanner.safe_get", fail)
    execute_scan(app, scan["id"], {})
    result = get_scan(app.config["DATABASE"], scan["id"])
    assert result["status"] == "error"
    assert result["result"] == "error"
    assert "connect" in result["error_message"]


def test_full_mocked_scan_cross_validates_vulnerable_verdict(app, monkeypatch):
    scan = create_scan(
        app.config["DATABASE"],
        {
            "target_url": "http://dvwa.test/?id=1",
            "parameter_name": "id",
            "detection_methods": ["boolean", "error", "response"],
            "timeout": 1,
            "retry_count": 0,
            "validation_threshold": 70,
        },
    )

    def mocked_get(_session, url, *_args, **_kwargs):
        payload = parse_qs(urlsplit(url).query)["id"][0]
        if "1=2" in payload:
            body = "No matching record"
        elif payload.endswith("'") or payload.endswith('")') or payload.endswith("')"):
            body = "You have an error in your SQL syntax near quote"
        else:
            body = "Welcome administrator " * 20
        return ResponseSnapshot(url, 200, body, 5)

    monkeypatch.setattr("app.scanner.safe_get", mocked_get)
    execute_scan(app, scan["id"], {"security": "low"})
    result = get_scan(app.config["DATABASE"], scan["id"])
    assert result["status"] == "completed"
    assert result["result"] == "vulnerable"
    assert result["evidence"]["methods_confirmed"] == 2
    assert result["phases"]["final"]["status"] == "completed"
