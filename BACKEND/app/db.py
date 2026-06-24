import json
import sqlite3
from datetime import datetime, timezone


SCHEMA = """
CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    public_id TEXT UNIQUE,
    target_url TEXT NOT NULL,
    parameter_name TEXT NOT NULL,
    detection_methods TEXT NOT NULL,
    request_timeout REAL NOT NULL,
    retry_count INTEGER NOT NULL,
    validation_threshold INTEGER NOT NULL,
    status TEXT NOT NULL,
    result TEXT NOT NULL,
    confidence_score INTEGER NOT NULL DEFAULT 0,
    severity TEXT NOT NULL DEFAULT 'none',
    phases TEXT NOT NULL DEFAULT '{}',
    logs TEXT NOT NULL DEFAULT '[]',
    evidence TEXT NOT NULL DEFAULT '{}',
    error_message TEXT,
    created_date TEXT NOT NULL,
    updated_date TEXT NOT NULL,
    completed_date TEXT
);
CREATE INDEX IF NOT EXISTS idx_scans_created_date ON scans(created_date DESC);
"""

JSON_FIELDS = {"detection_methods", "phases", "logs", "evidence"}
MUTABLE_FIELDS = {
    "status",
    "result",
    "confidence_score",
    "severity",
    "phases",
    "logs",
    "evidence",
    "error_message",
    "completed_date",
}


def utc_now():
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def connect(database):
    connection = sqlite3.connect(database, timeout=10)
    connection.row_factory = sqlite3.Row
    return connection


def init_database(database):
    with connect(database) as connection:
        connection.executescript(SCHEMA)


def mark_interrupted_scans(database):
    now = utc_now()
    with connect(database) as connection:
        connection.execute(
            """
            UPDATE scans
            SET status = 'error', result = 'error', severity = 'none',
                error_message = 'The backend restarted before this scan completed.',
                updated_date = ?, completed_date = ?
            WHERE status IN ('queued', 'running')
            """,
            (now, now),
        )


def _serialize(row):
    if row is None:
        return None
    data = dict(row)
    data.pop("id", None)
    data["id"] = data.pop("public_id")
    for field in JSON_FIELDS:
        data[field] = json.loads(data[field])
    return data


def create_scan(database, payload):
    now = utc_now()
    with connect(database) as connection:
        cursor = connection.execute(
            """
            INSERT INTO scans (
                target_url, parameter_name, detection_methods, request_timeout,
                retry_count, validation_threshold, status, result,
                created_date, updated_date
            ) VALUES (?, ?, ?, ?, ?, ?, 'queued', 'inconclusive', ?, ?)
            """,
            (
                payload["target_url"],
                payload["parameter_name"],
                json.dumps(payload["detection_methods"]),
                payload["timeout"],
                payload["retry_count"],
                payload["validation_threshold"],
                now,
                now,
            ),
        )
        public_id = f"SCAN-{cursor.lastrowid:06d}"
        connection.execute("UPDATE scans SET public_id = ? WHERE id = ?", (public_id, cursor.lastrowid))
    return get_scan(database, public_id)


def get_scan(database, public_id):
    with connect(database) as connection:
        row = connection.execute("SELECT * FROM scans WHERE public_id = ?", (public_id,)).fetchone()
    return _serialize(row)


def list_scans(database, limit=50):
    with connect(database) as connection:
        rows = connection.execute(
            "SELECT * FROM scans ORDER BY created_date DESC LIMIT ?", (limit,)
        ).fetchall()
    return [_serialize(row) for row in rows]


def update_scan(database, public_id, **changes):
    invalid = set(changes) - MUTABLE_FIELDS
    if invalid:
        raise ValueError(f"Unsupported scan fields: {sorted(invalid)}")
    changes["updated_date"] = utc_now()
    assignments = []
    values = []
    for field, value in changes.items():
        assignments.append(f"{field} = ?")
        values.append(json.dumps(value) if field in JSON_FIELDS else value)
    values.append(public_id)
    with connect(database) as connection:
        connection.execute(
            f"UPDATE scans SET {', '.join(assignments)} WHERE public_id = ?",
            values,
        )
    return get_scan(database, public_id)


def delete_scan(database, public_id):
    with connect(database) as connection:
        cursor = connection.execute("DELETE FROM scans WHERE public_id = ?", (public_id,))
    return cursor.rowcount > 0

