# SQLShield FYP Platform

Professional React frontend for the Final Year Project:

**Enhanced Detection of SQL Injection in Web Applications**

The interface presents a cybersecurity SaaS-style workflow for structured multi-phase SQL injection validation, including dashboard metrics, scan configuration, detection pipeline visualization, live logs, reports, and methodology pages.

## Run Locally

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` when the backend does not use the default address:

```text
VITE_API_BASE_URL=http://127.0.0.1:5000
```

Start the Flask backend before running a scan. Full backend and DVWA setup instructions are in the project-root `README.md`.

## Useful Commands

```bash
npm run build
npm run lint
npm run lint:fix
```

## Scan Data

The app calls the Flask API and polls scan records while the backend executes each detection phase. Scan history and evidence are persisted in SQLite.
# Enhanced-SQL-injection-FYP-2
