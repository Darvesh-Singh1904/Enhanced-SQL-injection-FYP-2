# AGENTS.md — FYP 2 Codex Handoff

## 1. Project Identity

- Student: Darvesh Singh
- Student ID: 1211110669
- Supervisor: Dr. Navaneethan A. (Dr. Nava)
- Final title: **Enhanced Detection of SQL Injection in Web Applications**
- Repository: `Darvesh-Singh1904/Enhanced-SQL-injection-FYP-2`
- Current implementation commit: `516e537dda00d0a7af2422ec0ad2a26ae747a593`
- Project type: **Application-based cybersecurity FYP**
- Main contribution: improve SQL injection detection reliability through a structured multi-phase validation workflow.

Treat the repository code as the source of truth for implementation details. Do not reuse outdated FYP 1 assumptions when they conflict with the current code.

---

## 2. Non-Negotiable Final Scope

The project includes:

1. Baseline request capture.
2. Boolean-based SQL injection detection.
3. Error-based SQL injection detection.
4. Response analysis using content similarity, response length, HTTP status, and new SQL error patterns.
5. Cross-validation of independent findings.
6. Final verdict generation.
7. Web frontend for scan configuration, progress, logs, history, and evidence.
8. Flask backend and SQLite persistence.
9. Testing on authorised local/private targets such as DVWA.
10. External comparison of results with SQLMap.

The project explicitly excludes:

- AI
- Machine learning
- XAI or explainable AI
- SME dashboard
- Questionnaire
- Docker attack simulation
- Exploitability prioritisation
- Time-based SQL injection detection
- UNION-based extraction
- Database enumeration
- Data dumping
- Credential extraction
- Destructive exploitation
- Scanning arbitrary public targets
- Direct SQLMap integration into the application

SQLMap is only an external benchmark used during evaluation. It is not a backend module and is not called by the application.

Do not add excluded features unless Darvesh explicitly changes the scope.

---

## 3. Current Codebase Truth

### 3.1 Repository Layout

```text
/
├── BACKEND/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── analysis.py
│   │   ├── db.py
│   │   ├── executor.py
│   │   ├── routes.py
│   │   ├── scanner.py
│   │   └── validation.py
│   ├── tests/
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   └── run.py
├── FRONTEND/
│   ├── src/
│   │   ├── api/appClient.js
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.jsx
│   ├── package.json
│   └── .env.example
└── README.md
```

### 3.2 Backend

- Framework: Flask.
- Storage: SQLite, created automatically under `BACKEND/instance/` unless `DATABASE_PATH` is configured.
- Background execution: local `ThreadPoolExecutor`.
- HTTP client: `requests`.
- CORS is configurable.
- Interrupted queued/running scans are marked as errors after backend restart.
- Cookies are accepted only for the running scan and are not stored in SQLite, returned by the API, or written to logs.

API endpoints:

```text
GET    /api/health
POST   /api/scans
GET    /api/scans?limit=50
GET    /api/scans/<id>
DELETE /api/scans/<id>
```

Final results:

```text
vulnerable
not_vulnerable
inconclusive
error
```

### 3.3 Frontend

- React 18
- Vite
- Tailwind CSS
- React Router
- Framer Motion
- Recharts
- Radix-based UI components
- Lucide icons
- Native `fetch` through `FRONTEND/src/api/appClient.js`
- No React Query dependency in the current package manifest.

Pages:

```text
/
 /detection
 /reports
 /methodology
 /about
```

The Detection page:

- accepts target URL, query parameter, selected methods, timeout, retry count, validation threshold, and optional authorised-session cookies;
- sends a real request to the Flask API;
- polls the scan until completion;
- displays live phases and logs;
- stores and reloads scan history from SQLite through the API.

Do not describe the current frontend as using a mock store or mock backend.

---

## 4. Exact Detection Workflow

### 4.1 Input Validation

The backend only accepts:

- absolute HTTP/HTTPS URLs;
- a query parameter already present exactly once in the URL;
- Boolean and/or error detection, with response analysis always included;
- timeout from 1 to 30 seconds;
- retry count from 0 to 3;
- validation threshold from 50 to 95;
- a valid optional cookie string.

The backend permits:

- loopback targets;
- RFC1918 private IPv4 targets;
- private IPv6 targets;
- explicitly allowlisted hosts.

It rejects:

- arbitrary public hosts by default;
- link-local, multicast, and unspecified addresses;
- embedded URL credentials;
- URL fragments;
- invalid or duplicated parameters;
- unsafe redirect destinations.

### 4.2 Baseline

The backend sends the original target URL without an SQL injection payload and records:

- final URL;
- HTTP status code;
- response length;
- SHA-256 hash;
- elapsed milliseconds;
- truncation status.

### 4.3 Boolean Detection

Two true/false pairs are used:

```text
numeric:
<original> AND 1=1-- -
<original> AND 1=2-- -

quoted:
<original>' AND '1'='1'-- -
<original>' AND '1'='2'-- -
```

The comparison uses:

- baseline-to-true similarity;
- baseline-to-false similarity;
- true-to-false similarity;
- response-length difference ratio;
- HTTP status changes.

Current important thresholds in `analysis.py`:

```text
divergent when:
- status changed, or
- length difference >= 0.08, or
- true/false similarity <= 0.92

positive when divergent and:
- status changed, or
- baseline similarity gap >= 0.08, or
- length difference >= 0.15
```

### 4.4 Error Detection

The backend sends non-destructive malformed inputs based on the original value:

```text
<original>'
<original>")
<original>')
```

It checks for new error signatures not present in the baseline for:

- MySQL/MariaDB
- PostgreSQL
- SQLite
- Microsoft SQL Server
- Oracle

### 4.5 Response Analysis

The response-analysis phase correlates:

- positive Boolean pairs;
- new SQL error signatures;
- HTTP status variations;
- total responses compared.

It produces up to 20 corroboration points.

### 4.6 Final Verdict

Current weighting:

```text
Boolean positive: 45 points
Error positive:   35 points
Response support:  0–20 points
Maximum:          100 points
```

Decision rules:

```text
vulnerable:
- Boolean positive
- Error positive
- confidence >= configured threshold

not_vulnerable:
- neither Boolean nor error method is positive
- no selected detection method failed

inconclusive:
- evidence is mixed, weak, incomplete, or only one independent method confirms

error:
- no method could complete or a fatal scan error occurred
```

Do not claim that response analysis is an independent third detector. It is a corroboration and comparison phase supporting the Boolean and error findings.

---

## 5. Setup and Verification Commands

### Backend

```powershell
cd BACKEND
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
python run.py
```

Backend URL:

```text
http://127.0.0.1:5000
```

### Frontend

```powershell
cd FRONTEND
npm install
Copy-Item .env.example .env
npm run dev
```

Default frontend URL:

```text
http://localhost:5173
```

### Automated verification

```powershell
cd BACKEND
python -m pytest -q

cd ..\FRONTEND
npm run lint
npm run typecheck
npm run build
```

Never state that tests passed unless the commands were actually executed and the output was captured.

---

## 6. Authorised DVWA Evaluation

Recommended controlled target:

```text
Target URL:
http://127.0.0.1/dvwa/vulnerabilities/sqli/?id=1&Submit=Submit

Parameter:
id

Cookies:
security=low; PHPSESSID=<authorised-local-session>
```

Required evaluation work:

1. Run the application against controlled vulnerable DVWA cases.
2. Run it against a controlled non-vulnerable or protected case.
3. Record the application verdict, confidence, evidence, and logs.
4. Test failure cases such as unreachable target, missing parameter, and blocked public host.
5. Run SQLMap separately against the same authorised DVWA target.
6. Compare whether both tools identify the same vulnerable parameter.
7. Do not claim a false-positive reduction percentage unless a defined test set and calculation are provided.
8. Preserve screenshots and command output for Chapter 6.
9. Never test a system without explicit authorisation.

---

## 7. Final Report Structure Required by the Handbook

This is an application-based final report:

```text
Chapter 1: Introduction
Chapter 2: Literature Review
Chapter 3: Requirements Analysis
Chapter 4: System Design
Chapter 5: Implementation
Chapter 6: Testing
Chapter 7: Conclusion
References
Appendices
```

Appendices should include:

- Updated project Gantt chart
- FYP 2 meeting logs
- Turnitin similarity-index page
- Technical/design documentation if useful

Do not use the interim-report structure or label this as FYP 1.

---

## 8. Current Report Status and Required Corrections

The latest report PDF contains Chapters 1 and 2 in a mostly revised form, but later sections and front matter still contain old FYP 1 content.

### 8.1 Front Matter

Fix:

- `CPT6314 Project I` references.
- old term references such as `2530 Term`.
- declaration date placeholder.
- copyright year placeholder.
- abstract written in future tense.
- abstract claims about manual testing, Kali Linux, and a proposed framework that no longer reflect the completed Flask/React application.
- broken Table of Contents bookmarks.
- empty List of Tables, List of Figures, List of Abbreviations, and List of Appendices.
- old chapter titles and numbering shown in the Table of Contents.

The abstract must describe the completed system, actual methods, actual controlled testing, and actual results. Do not invent results before testing is complete.

### 8.2 Chapter 1

Keep the application-based structure:

```text
1.1 Overview
1.2 Problem Statement
1.3 Project Objectives
1.4 Project Scope
1.5 Project Limitations
1.6 Methodology
1.7 Target Audience
1.8 Summary
```

Fix:

- `Methadology` -> `Methodology`.
- `Project Limitation` -> `Project Limitations`.
- numbered scope list currently begins at 2 instead of 1.
- update citations according to the verified reference mapping.
- use present/past tense consistently now that the system exists.
- describe SQLMap as an external comparison tool only.

### 8.3 Chapter 2

Current intended structure:

```text
2.1 Overview
2.2 SQL Injection in Web Applications
    2.2.1 Causes and Impact
    2.2.2 Common SQL Injection Types
2.3 SQL Injection Prevention Methods
    2.3.1 Input Validation
    2.3.2 Parameterised Queries
    2.3.3 Stored Procedures
2.4 SQL Injection Detection Techniques
    2.4.1 Boolean-Based Detection
    2.4.2 Error-Based Detection
    2.4.3 Response Analysis
2.5 Multi-Phase Validation Workflow
2.6 SQLMap
2.7 Limitations of Existing Detection Approaches
2.8 Research Gap
2.9 Comparison of Related Studies
2.10 Summary
```

Fix:

- duplicate `2.1 Overview` heading.
- duplicate section number `2.8`; Comparison of Related Studies must be `2.9`.
- wrong comparison-table authors, including `Sharma & Gupta (2022)`.
- missing or weak in-text citations.
- repeated generic statements.
- unsupported claims.
- wording implying AI, explainability, prioritisation, or ML.
- statements that claim SQLMap lacks explanation as a main research problem; the project focus is reliability and structured validation, not explainability.
- future tense where the implemented system is being described.

Use the related-studies table columns:

```text
Study | Focus | Detection | Validation | Contribution | Limitation
```

### 8.4 Chapter 3

The current Chapter 3 is partly based on the old proposal and must be revised.

Requirements must reflect the actual system:

Functional examples:

- enter an authorised target URL;
- identify one existing GET query parameter;
- select Boolean and/or error detection;
- always perform response analysis;
- submit optional DVWA session cookies;
- validate the target and reject unsafe destinations;
- create and execute a scan;
- show phase status and logs;
- generate one of four final verdicts;
- persist scan records;
- list, open, and delete completed scans.

Non-functional examples:

- safety;
- reliability;
- usability;
- responsiveness;
- maintainability;
- controlled resource usage;
- error handling;
- privacy of temporary cookies.

Remove:

- questionnaire sections;
- AI/ML/XAI requirements;
- explanation-engine requirements;
- claims that the project prioritises exploitation;
- requirements not implemented in the repository.

### 8.5 Chapter 4

The current chapter still contains drafting labels such as `(update)`, `(keep)`, and `(redo)`. Remove all of them.

All diagrams must match the implemented application:

- Context diagram
- Use case diagram and descriptions
- Activity diagram
- Class diagram
- Sequence diagram
- System architecture
- Interface design/screenshots
- Summary

The architecture must show:

```text
User
-> React/Vite frontend
-> Flask REST API
-> Validation layer
-> Background ScanExecutor
-> Scanner
-> HTTP requests to authorised target
-> Analysis/cross-validation
-> SQLite database
-> API response
-> Frontend evidence/log/history display
```

Do not include:

- AI model;
- ML pipeline;
- XAI engine;
- Docker attack simulator;
- prioritisation engine;
- SQLMap as an internal module.

### 8.6 Chapter 5

Chapter 5 is currently critically outdated and must be rewritten.

Incorrect claims to remove:

- “detection engine implemented in JavaScript”.
- “future Flask backend”.
- “mock backend”.
- “no persistent database”.
- local `entities/Scan.js` as the active data source.
- planned `/scan` endpoints that do not match the real API.
- unverified PDF/JSON export.
- React Query if not actually installed.
- PostgreSQL as the current database.
- old source markers such as `【60†L146-L158】`.

Rewrite Chapter 5 from the actual repository:

```text
5.1 Overview
5.2 Development Environment
    5.2.1 Tools and Platforms
    5.2.2 Languages, Frameworks, and Libraries
    5.2.3 Software Versions
5.3 Repository and System Setup
    5.3.1 Backend Setup
    5.3.2 Frontend Setup
    5.3.3 Environment Configuration
5.4 Backend Implementation
    5.4.1 Flask Application and API
    5.4.2 Input and Target Validation
    5.4.3 Scan Execution
    5.4.4 Detection and Response Analysis
    5.4.5 Cross-Validation and Verdict Logic
    5.4.6 SQLite Persistence
5.5 Frontend Implementation
    5.5.1 Dashboard
    5.5.2 Detection Workspace
    5.5.3 Reports
    5.5.4 Methodology and About Pages
    5.5.5 API Integration
5.6 Security and Ethical Controls
5.7 Challenges Encountered and Solutions
5.8 Version Control and Repository Structure
5.9 Summary
```

### 8.7 Chapter 6

Chapter 6 must be written from real evidence:

```text
6.1 Unit Testing
    6.1.1 Test Plan
    6.1.2 Test Data
    6.1.3 Test Results
6.2 Integration Testing
6.3 System Testing
6.4 Security Testing
    6.4.1 Controlled Vulnerability Assessment
    6.4.2 SQLMap Comparison
6.5 Acceptance Testing
6.6 Optional Usability Testing
6.7 Summary
```

Use tables with test ID, component, input, expected result, actual result, status, and evidence.

Do not fabricate test outputs or SQLMap comparison results.

### 8.8 Chapter 7

Write only after testing is complete:

- objective-by-objective achievement;
- main findings;
- limitations;
- recommendations/future work;
- final conclusion.

Future work may mention POST parameters, additional DBMS patterns, more robust dynamic-content normalisation, and a production task queue. Do not present excluded features as completed.

---

## 9. Verified Core References and Usage

### Quick View

```text
Abdullayev, V., & Chauhan, A. S. (2023). SQL injection attack: Quick view. Mesopotamian Journal of Cybersecurity, 2023, 30–34. https://doi.org/10.58496/MJCS/2023/006
```

Use for:

- general SQL injection overview;
- prevention methods;
- broad detection approaches.

### Detection, Prioritization & Prevention

```text
Paul, A., Sharma, V., & Olukoya, O. (2024). SQL injection attack: Detection, prioritization & prevention. Journal of Information Security and Applications, 85, 103871. https://doi.org/10.1016/j.jisa.2024.103871
```

Use carefully:

- detection limitations;
- multi-source or holistic detection discussion;
- comparison of modern approaches.

This paper contains ML and prioritisation. Cite only the portions relevant to detection and general limitations. Do not import its ML or prioritisation scope into this project.

### SQLMap on DVWA

```text
Abdullah, H. S., Hamad, Z. O., & Khalind, O. S. (2023). Analysis of SQLMAP efficacy in exploiting SQL injection vulnerabilities in web applications: A case study on DVWA. In 2023 International Conference on Engineering Applied and Nano Sciences (ICEANS) (pp. 13–18). IEEE. https://doi.org/10.1109/ICEANS58413.2023.10630454
```

Use for:

- SQLMap;
- DVWA;
- controlled automated testing;
- external benchmark justification.

### SQLMap and Machine Learning Paper

```text
Begum, M. F., Sree, L. C., & Manasa, P. (2025). Enhancement of web application security using SQLMap and machine learning. International Research Journal of Innovations in Engineering and Technology, 9(Special Issue INSPIRE’25), 267–272. https://doi.org/10.47001/IRJIET/2025.INSPIRE43
```

Use only for:

- automation workflow;
- SQLMap usability;
- modular tool design;
- reporting and UI concepts.

Do not cite its Random Forest or ML claims as part of the proposed system.

### OWASP

The current OWASP SQL Injection community page does not show a clear publication year. Do not automatically cite it as 2021 without verification.

Preferred APA form if using the current page:

```text
OWASP Foundation. (n.d.). SQL injection. Retrieved <retrieval date>, from https://owasp.org/www-community/attacks/SQL_Injection
```

Use for:

- definition;
- consequences;
- prevention guidance;
- ethical/security context.

Do not use or cite the X-IDS paper. XAI is outside the final scope.

---

## 10. Immediate Execution Order

When asked to continue this FYP, follow this sequence:

1. Inspect the current repository and report before editing.
2. Run backend and frontend verification commands.
3. Record real outputs and unresolved failures.
4. Stabilise Chapters 1 and 2:
   - correct citations;
   - fix numbering;
   - remove old scope;
   - repair the related-studies table;
   - update front matter and abstract only after results exist.
5. Rewrite Chapter 3 from the actual implemented requirements.
6. Redraw Chapter 4 diagrams from the implemented architecture.
7. Rewrite Chapter 5 from the real Flask/React/SQLite code.
8. Perform controlled DVWA and SQLMap evaluation.
9. Write Chapter 6 from captured test evidence.
10. Write Chapter 7 after evaluating the objectives.
11. Regenerate the Table of Contents, lists, references, and appendices.
12. Perform a final consistency and formatting pass.

---

## 11. Working Rules for Codex

- Be critical. Do not agree with Darvesh automatically when a technically or academically stronger option exists.
- Explain conflicts clearly and use the repository, handbook, and verified papers as evidence.
- Make the smallest correct change rather than broad rewrites.
- Preserve the existing frontend design unless a functional correction is needed.
- Do not invent code, test results, screenshots, references, metrics, or findings.
- Do not claim false-positive reduction without a measured dataset and calculation.
- Do not use “accuracy” unless a labelled test set supports it.
- Prefer “detection reliability”, “cross-validation”, “confidence”, and “agreement with SQLMap”.
- Use student-written, direct academic language. Avoid inflated claims and unnecessary filler.
- Keep implementation documentation technically exact.
- Ensure every report statement can be traced to code, test evidence, the handbook, or a cited source.
- Ask for confirmation only when a change would alter the agreed project scope.
- Never weaken the local/private-target safety controls.
- Never add offensive extraction or destructive testing features.

---

## 12. Definition of Done

The project is ready for submission only when:

- backend tests pass;
- frontend lint, typecheck, and build pass;
- a real controlled DVWA scan is documented;
- SQLMap comparison is documented;
- negative and error cases are tested;
- Chapters 1–7 match the final application-based handbook structure;
- Chapters 3–5 match the actual repository;
- Chapter 6 contains real test evidence;
- Chapter 7 maps results to all four objectives;
- diagrams match the implemented architecture;
- all references and in-text citations are consistent;
- no AI/ML/XAI, time-based testing, exploitability prioritisation, or attack simulation remains in the final scope;
- front matter, TOC, figures, tables, abbreviations, appendices, meeting logs, and Turnitin page are complete.
