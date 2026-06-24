import hashlib
import re
from dataclasses import dataclass
from difflib import SequenceMatcher


SQL_ERROR_PATTERNS = {
    "mysql": [
        re.compile(r"you have an error in your sql syntax", re.I),
        re.compile(r"warning.*mysql_", re.I),
        re.compile(r"mysqli?_(query|fetch|num_rows)", re.I),
    ],
    "postgresql": [
        re.compile(r"postgresql.*error", re.I),
        re.compile(r"pg_query\(\)", re.I),
        re.compile(r"unterminated quoted string at or near", re.I),
    ],
    "sqlite": [
        re.compile(r"sqlite(3)?::?exception", re.I),
        re.compile(r"sqlite error", re.I),
        re.compile(r"unrecognized token", re.I),
    ],
    "sql_server": [
        re.compile(r"unclosed quotation mark after the character string", re.I),
        re.compile(r"microsoft.*odbc.*sql server", re.I),
        re.compile(r"incorrect syntax near", re.I),
    ],
    "oracle": [
        re.compile(r"ora-\d{5}", re.I),
        re.compile(r"oracle error", re.I),
        re.compile(r"quoted string not properly terminated", re.I),
    ],
}


@dataclass
class ResponseSnapshot:
    url: str
    status_code: int
    body: str
    elapsed_ms: int
    truncated: bool = False

    def public(self):
        encoded = self.body.encode("utf-8", errors="replace")
        return {
            "url": self.url,
            "status_code": self.status_code,
            "length": len(encoded),
            "sha256": hashlib.sha256(encoded).hexdigest(),
            "elapsed_ms": self.elapsed_ms,
            "truncated": self.truncated,
        }


def content_similarity(left, right):
    return round(SequenceMatcher(None, left or "", right or "", autojunk=False).ratio(), 4)


def length_difference_ratio(left, right):
    denominator = max(len(left or ""), len(right or ""), 1)
    return round(abs(len(left or "") - len(right or "")) / denominator, 4)


def compare_boolean_pair(baseline, true_response, false_response):
    true_baseline = content_similarity(baseline.body, true_response.body)
    false_baseline = content_similarity(baseline.body, false_response.body)
    pair_similarity = content_similarity(true_response.body, false_response.body)
    length_delta = length_difference_ratio(true_response.body, false_response.body)
    status_changed = true_response.status_code != false_response.status_code
    baseline_gap = true_baseline - false_baseline
    divergent = status_changed or length_delta >= 0.08 or pair_similarity <= 0.92
    positive = divergent and (status_changed or baseline_gap >= 0.08 or length_delta >= 0.15)
    strength = min(
        100,
        round(
            (35 if status_changed else 0)
            + min(length_delta / 0.20, 1) * 30
            + min(max(baseline_gap, 0) / 0.20, 1) * 35
        ),
    )
    return {
        "positive": positive,
        "score": strength if positive else min(strength, 40),
        "true_baseline_similarity": true_baseline,
        "false_baseline_similarity": false_baseline,
        "true_false_similarity": pair_similarity,
        "length_difference_ratio": length_delta,
        "status_changed": status_changed,
    }


def match_sql_errors(text):
    matches = []
    for database, patterns in SQL_ERROR_PATTERNS.items():
        for pattern in patterns:
            match = pattern.search(text or "")
            if match:
                start = max(0, match.start() - 100)
                end = min(len(text), match.end() + 180)
                excerpt = re.sub(r"\s+", " ", text[start:end]).strip()[:300]
                matches.append(
                    {"database": database, "pattern": pattern.pattern, "excerpt": excerpt}
                )
                break
    return matches


def calculate_verdict(
    boolean_positive,
    error_positive,
    response_score,
    threshold=70,
    completed_methods=2,
    failed_methods=0,
):
    confidence = min(
        100,
        (45 if boolean_positive else 0)
        + (35 if error_positive else 0)
        + max(0, min(int(response_score), 20)),
    )
    if completed_methods == 0:
        return {"result": "error", "confidence_score": 0, "severity": "none"}
    if boolean_positive and error_positive and confidence >= threshold:
        return {"result": "vulnerable", "confidence_score": confidence, "severity": "high"}
    if not boolean_positive and not error_positive and failed_methods == 0:
        return {"result": "not_vulnerable", "confidence_score": 100 - confidence, "severity": "none"}
    return {"result": "inconclusive", "confidence_score": confidence, "severity": "none"}
