import time
from urllib.parse import parse_qsl, urlencode, urljoin, urlsplit, urlunsplit

import requests

from .analysis import (
    ResponseSnapshot,
    calculate_verdict,
    compare_boolean_pair,
    match_sql_errors,
)
from .db import get_scan, update_scan, utc_now
from .validation import ValidationError, validate_target_url


REDIRECT_STATUSES = {301, 302, 303, 307, 308}


class ScanRequestError(RuntimeError):
    pass


def replace_parameter(url, parameter_name, value):
    parsed = urlsplit(url)
    query = [(key, value if key == parameter_name else current) for key, current in parse_qsl(parsed.query, keep_blank_values=True)]
    return urlunsplit((parsed.scheme, parsed.netloc, parsed.path, urlencode(query), parsed.fragment))


def original_parameter_value(url, parameter_name):
    return next(value for key, value in parse_qsl(urlsplit(url).query, keep_blank_values=True) if key == parameter_name)


def _read_response(response, max_bytes):
    chunks = []
    size = 0
    truncated = False
    for chunk in response.iter_content(chunk_size=16384):
        if not chunk:
            continue
        remaining = max_bytes - size
        if len(chunk) > remaining:
            chunks.append(chunk[:remaining])
            truncated = True
            break
        chunks.append(chunk)
        size += len(chunk)
        if size >= max_bytes:
            truncated = True
            break
    raw = b"".join(chunks)
    encoding = response.encoding or "utf-8"
    return raw.decode(encoding, errors="replace"), truncated


def safe_get(session, url, timeout, allowed_hosts, max_redirects, max_bytes, retries=0):
    current = url
    for redirect_count in range(max_redirects + 1):
        validate_target_url(current, allowed_hosts=allowed_hosts)
        started = time.perf_counter()
        response = None
        last_error = None
        for attempt in range(retries + 1):
            try:
                response = session.get(
                    current,
                    timeout=(min(3.0, timeout), timeout),
                    allow_redirects=False,
                    stream=True,
                    headers={"User-Agent": "SQLShield-FYP/1.0 (authorised security testing)"},
                )
                break
            except requests.Timeout as error:
                last_error = ScanRequestError("Request timed out.")
                last_error.__cause__ = error
            except requests.ConnectionError as error:
                last_error = ScanRequestError("Could not connect to the target.")
                last_error.__cause__ = error
            except requests.RequestException as error:
                raise ScanRequestError(f"Request failed: {error.__class__.__name__}.") from error
            if attempt < retries:
                time.sleep(min(0.25 * (attempt + 1), 0.75))
        if response is None:
            raise last_error

        try:
            if response.status_code in REDIRECT_STATUSES and response.headers.get("Location"):
                if redirect_count >= max_redirects:
                    raise ScanRequestError("The target exceeded the redirect limit.")
                current = urljoin(current, response.headers["Location"])
                continue
            body, truncated = _read_response(response, max_bytes)
            elapsed = round((time.perf_counter() - started) * 1000)
            return ResponseSnapshot(response.url or current, response.status_code, body, elapsed, truncated)
        finally:
            response.close()
    raise ScanRequestError("The target exceeded the redirect limit.")


class ProgressRecorder:
    def __init__(self, database, scan_id):
        self.database = database
        self.scan_id = scan_id
        self.phases = {}
        self.logs = []

    def log(self, level, message):
        timestamp = time.strftime("%H:%M:%S", time.gmtime())
        self.logs.append(f"[{timestamp}] [{level}] {message}")
        update_scan(self.database, self.scan_id, logs=self.logs)

    def phase(self, name, status, score=0, **extra):
        self.phases[name] = {"status": status, "score": score, **extra}
        update_scan(self.database, self.scan_id, phases=self.phases)


def execute_scan(app, scan_id, cookies):
    database = app.config["DATABASE"]
    scan = get_scan(database, scan_id)
    recorder = ProgressRecorder(database, scan_id)
    allowed_hosts = [item.strip() for item in app.config["ALLOWED_TARGET_HOSTS"].split(",") if item.strip()]
    selected = set(scan["detection_methods"])
    completed_methods = 0
    failed_methods = 0
    boolean_positive = False
    error_positive = False
    response_score = 0
    evidence = {"baseline": {}, "boolean": [], "error": [], "response_analysis": {}, "methods_confirmed": 0, "total_methods": len(selected - {"response"})}

    update_scan(database, scan_id, status="running", result="inconclusive")
    session = requests.Session()
    session.cookies.update(cookies)

    try:
        recorder.phase("baseline", "running", progress=20)
        recorder.log("INFO", f"Sending baseline request to {scan['target_url']}")
        baseline = safe_get(
            session,
            scan["target_url"],
            scan["request_timeout"],
            allowed_hosts,
            app.config["MAX_REDIRECTS"],
            app.config["MAX_RESPONSE_BYTES"],
            scan["retry_count"],
        )
        evidence["baseline"] = baseline.public()
        recorder.phase("baseline", "completed", score=100)
        recorder.log("PASS", f"Baseline captured: HTTP {baseline.status_code}, {len(baseline.body.encode('utf-8'))} bytes")

        original = original_parameter_value(scan["target_url"], scan["parameter_name"])
        observed = []

        if "boolean" in selected:
            recorder.phase("boolean", "running", progress=10)
            recorder.log("INFO", "Starting Boolean-based true/false pair analysis")
            pairs = [
                ("numeric", f"{original} AND 1=1-- -", f"{original} AND 1=2-- -"),
                ("quoted", f"{original}' AND '1'='1'-- -", f"{original}' AND '1'='2'-- -"),
            ]
            try:
                for label, true_payload, false_payload in pairs:
                    true_response = safe_get(session, replace_parameter(scan["target_url"], scan["parameter_name"], true_payload), scan["request_timeout"], allowed_hosts, app.config["MAX_REDIRECTS"], app.config["MAX_RESPONSE_BYTES"], scan["retry_count"])
                    false_response = safe_get(session, replace_parameter(scan["target_url"], scan["parameter_name"], false_payload), scan["request_timeout"], allowed_hosts, app.config["MAX_REDIRECTS"], app.config["MAX_RESPONSE_BYTES"], scan["retry_count"])
                    comparison = compare_boolean_pair(baseline, true_response, false_response)
                    comparison.update({"pair": label, "true_payload": true_payload, "false_payload": false_payload, "true_response": true_response.public(), "false_response": false_response.public()})
                    evidence["boolean"].append(comparison)
                    observed.extend([true_response, false_response])
                    recorder.log("PASS" if comparison["positive"] else "INFO", f"{label.title()} pair comparison completed (score {comparison['score']}%)")
                boolean_positive = any(item["positive"] for item in evidence["boolean"])
                completed_methods += 1
                recorder.phase("boolean", "completed", score=max(item["score"] for item in evidence["boolean"]))
            except ScanRequestError as error:
                failed_methods += 1
                recorder.phase("boolean", "failed", score=0)
                recorder.log("ERROR", f"Boolean checks failed: {error}")
        else:
            recorder.phase("boolean", "completed", score=0, skipped=True)
            recorder.log("INFO", "Boolean-based detection was not selected")

        if "error" in selected:
            recorder.phase("error", "running", progress=10)
            recorder.log("INFO", "Starting non-destructive SQL error checks")
            baseline_patterns = {(item["database"], item["pattern"]) for item in match_sql_errors(baseline.body)}
            error_payloads = [("single_quote", f"{original}'"), ("double_quote_parenthesis", f'{original}")'), ("quote_parenthesis", f"{original}')")]
            successful_probes = 0
            for label, payload in error_payloads:
                try:
                    response = safe_get(session, replace_parameter(scan["target_url"], scan["parameter_name"], payload), scan["request_timeout"], allowed_hosts, app.config["MAX_REDIRECTS"], app.config["MAX_RESPONSE_BYTES"], scan["retry_count"])
                    observed.append(response)
                    matches = [item for item in match_sql_errors(response.body) if (item["database"], item["pattern"]) not in baseline_patterns]
                    evidence["error"].append({"payload_label": label, "payload": payload, "response": response.public(), "matches": matches})
                    successful_probes += 1
                    recorder.log("PASS" if matches else "INFO", f"Malformed input {label} completed; {len(matches)} new SQL error pattern(s)")
                except ScanRequestError as error:
                    evidence["error"].append({"payload_label": label, "payload": payload, "error": str(error), "matches": []})
                    recorder.log("WARN", f"Malformed input {label} failed: {error}")
            if successful_probes:
                error_positive = any(item.get("matches") for item in evidence["error"])
                completed_methods += 1
                recorder.phase("error", "completed", score=90 if error_positive else 0)
            else:
                failed_methods += 1
                recorder.phase("error", "failed", score=0)
        else:
            recorder.phase("error", "completed", score=0, skipped=True)
            recorder.log("INFO", "Error-based detection was not selected")

        recorder.phase("response", "running", progress=40)
        recorder.log("INFO", "Comparing response length, content similarity, and HTTP status")
        divergent_pairs = sum(1 for item in evidence["boolean"] if item["positive"])
        error_matches = sum(len(item.get("matches", [])) for item in evidence["error"])
        status_variations = len({item.status_code for item in [baseline, *observed]}) > 1
        response_score = min(20, divergent_pairs * 8 + min(error_matches, 2) * 4 + (4 if status_variations else 0))
        evidence["response_analysis"] = {"responses_compared": 1 + len(observed), "divergent_boolean_pairs": divergent_pairs, "new_sql_error_patterns": error_matches, "status_variation": status_variations, "corroboration_score": response_score}
        recorder.phase("response", "completed", score=response_score * 5)
        recorder.log("PASS" if response_score else "INFO", f"Response analysis completed with {response_score}/20 corroboration points")

        recorder.phase("validation", "running", progress=60)
        recorder.log("INFO", "Cross-validating independent findings")
        evidence["methods_confirmed"] = int(boolean_positive) + int(error_positive)
        verdict = calculate_verdict(boolean_positive, error_positive, response_score, scan["validation_threshold"], completed_methods, failed_methods)
        recorder.phase("validation", "completed", score=verdict["confidence_score"])
        recorder.log("PASS" if evidence["methods_confirmed"] >= 2 else "INFO", f"Independent methods confirmed: {evidence['methods_confirmed']}/{evidence['total_methods']}")

        recorder.phase("final", "running", progress=80)
        recorder.log("INFO", "Computing final verdict")
        recorder.phase("final", "completed", score=verdict["confidence_score"])
        recorder.log("SUCCESS" if verdict["result"] == "vulnerable" else "INFO", f"Final verdict: {verdict['result']} ({verdict['confidence_score']}% confidence)")
        update_scan(database, scan_id, status="completed", evidence=evidence, completed_date=utc_now(), **verdict)
    except (ScanRequestError, ValidationError) as error:
        recorder.phase("final", "failed", score=0)
        recorder.log("ERROR", str(error))
        update_scan(database, scan_id, status="error", result="error", confidence_score=0, severity="none", evidence=evidence, error_message=str(error), completed_date=utc_now())
    except Exception as error:
        app.logger.exception("Scan %s failed", scan_id)
        recorder.phase("final", "failed", score=0)
        recorder.log("ERROR", "An unexpected scan error occurred")
        update_scan(database, scan_id, status="error", result="error", confidence_score=0, severity="none", evidence=evidence, error_message=str(error), completed_date=utc_now())
    finally:
        session.close()
