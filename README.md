# SQLShield FYP Platform

Backend and frontend for **Enhanced Detection of SQL Injection in Web Applications**. The detector performs structured baseline, Boolean, error, response-comparison, and cross-validation phases without time-based testing, database enumeration, data extraction, or destructive exploitation.

> Use this software only against systems you own or are explicitly authorised to test. By default, the backend rejects public and link-local destinations and accepts only loopback/private targets such as a local DVWA installation.

## Prerequisites

- Python 3.10 or newer
- Node.js 18 or newer
- An authorised local target, such as DVWA configured at low security

## Backend setup

From the project root:

```powershell
cd BACKEND
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
python run.py
```

The backend starts at `http://127.0.0.1:5000`. SQLite is created automatically under `BACKEND/instance/` unless `DATABASE_PATH` is set.

Supported environment variables:

```text
DATABASE_PATH=instance/sqlshield.sqlite3
CORS_ORIGINS=http://localhost:5173
ALLOWED_TARGET_HOSTS=
MAX_RESPONSE_BYTES=1048576
MAX_REDIRECTS=3
SCAN_WORKERS=2
```

`ALLOWED_TARGET_HOSTS` is a comma-separated exception list for authorised hostnames. Normal local and RFC1918 private addresses do not need to be listed. Redirect destinations are validated using the same policy.

## Frontend setup

Open a second terminal:

```powershell
cd FRONTEND
npm install
Copy-Item .env.example .env
npm run dev
```

`VITE_API_BASE_URL` defaults to `http://127.0.0.1:5000`. Open the Vite URL, normally `http://localhost:5173`.

## Local DVWA example

Use a URL whose query string already contains the parameter being tested:

```text
Target URL: http://127.0.0.1/dvwa/vulnerabilities/sqli/?id=1&Submit=Submit
Parameter: id
Cookies: security=low; PHPSESSID=<your-authorised-local-session>
```

Cookies are held only for the running job. They are never stored in SQLite, returned by the API, or written to scan logs.

## API

Create a scan:

```powershell
$body = @{
  target_url = "http://127.0.0.1/dvwa/vulnerabilities/sqli/?id=1&Submit=Submit"
  parameter_name = "id"
  detection_methods = @("boolean", "error", "response")
  timeout = 10
  retry_count = 1
  validation_threshold = 70
  cookies = "security=low; PHPSESSID=replace-me"
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri http://127.0.0.1:5000/api/scans -ContentType application/json -Body $body
```

Endpoints:

- `GET /api/health`
- `POST /api/scans`
- `GET /api/scans?limit=50`
- `GET /api/scans/<id>`
- `DELETE /api/scans/<id>`

Poll the returned scan ID until `status` becomes `completed` or `error`. Final verdicts are `vulnerable`, `not_vulnerable`, `inconclusive`, or `error`.

## Verification

```powershell
cd BACKEND
python -m pytest -q

cd ..\FRONTEND
npm run lint
npm run typecheck
npm run build
```

Automated backend tests mock outbound target traffic. A live DVWA scan is intentionally not part of the automated suite.

## Detection limitations

- Only query-string parameters sent using HTTP GET are tested.
- Dynamic pages can still produce inconclusive comparisons.
- SQL error detection depends on visible database error messages.
- Background jobs are local to one Flask process; this is not a distributed task queue.
- Restarting the backend marks interrupted jobs as `error`.
- The implementation does not perform time-based SQL injection, SQLMap integration, database enumeration, or data extraction.

