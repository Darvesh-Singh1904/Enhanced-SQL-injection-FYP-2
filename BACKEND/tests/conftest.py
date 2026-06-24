import sys
from pathlib import Path

import pytest


BACKEND_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_ROOT))

from app import create_app


@pytest.fixture
def app(tmp_path):
    return create_app(
        {
            "TESTING": True,
            "DATABASE": str(tmp_path / "test.sqlite3"),
            "ALLOWED_TARGET_HOSTS": "dvwa.test",
            "CORS_ORIGINS": "http://localhost:5173",
        }
    )


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def valid_payload():
    return {
        "target_url": "http://dvwa.test/vulnerabilities/sqli/?id=1&Submit=Submit",
        "parameter_name": "id",
        "detection_methods": ["boolean", "error", "response"],
        "timeout": 5,
        "retry_count": 0,
        "validation_threshold": 70,
        "cookies": "security=low; PHPSESSID=test-session",
    }

