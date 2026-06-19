/**
 * scanSimulator.js
 * ─────────────────────────────────────────────────────────
 * Simulates the multi-phase SQL injection detection pipeline.
 * Each phase runs sequentially with realistic delays and
 * generates log entries + phase results.
 *
 * This is the core engine that drives the Detection Workspace
 * animation and log feed.
 *
 * PHASES:
 *  1. Baseline Request   — Captures normal response
 *  2. Boolean Detection   — Tests boolean-based payloads
 *  3. Error Detection     — Tests error-based payloads
 *  4. Response Analysis   — Compares response patterns
 *  5. Cross Validation    — Correlates all findings
 *  6. Final Validation    — Produces the validated verdict
 */

const PHASE_DEFINITIONS = [
  {
    id: "baseline",
    name: "Baseline Request",
    description: "Capturing normal application response for comparison baseline",
  },
  {
    id: "boolean",
    name: "Boolean-Based Detection",
    description: "Injecting boolean payloads (OR 1=1, AND 1=2) and comparing responses",
  },
  {
    id: "error",
    name: "Error-Based Detection",
    description: "Injecting malformed SQL to trigger database error messages",
  },
  {
    id: "response",
    name: "Response Analysis",
    description: "Analyzing status, length, headers, and content variations",
  },
  {
    id: "validation",
    name: "Cross Validation",
    description: "Correlating findings across all detection methods",
  },
  {
    id: "final",
    name: "Final Validation",
    description: "Computing confidence score and producing final detection verdict",
  },
];

/**
 * Simulates a full scan. Calls `onPhaseUpdate` and `onLog` callbacks
 * at each step so the UI can animate in real time.
 */
export async function runScanSimulation({
  targetUrl,
  parameterName,
  methods = ["boolean", "error", "response"],
  onPhaseUpdate,
  onLog,
  onComplete,
}) {
  const phases = {};
  const logs = [];

  const addLog = (level, message) => {
    const entry = `[${new Date().toISOString().split("T")[1].split(".")[0]}] [${level}] ${message}`;
    logs.push(entry);
    onLog?.(entry, logs);
  };

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Phase 1: Baseline
  phases.baseline = { status: "running", score: 0 };
  onPhaseUpdate?.({ ...phases });
  addLog("INFO", `Initiating baseline request to ${targetUrl}`);
  await wait(1200);
  addLog("INFO", `Parameter: ${parameterName}`);
  await wait(800);
  addLog("PASS", "Baseline response captured (200 OK, 3.2KB)");
  phases.baseline = { status: "completed", score: 100 };
  onPhaseUpdate?.({ ...phases });
  await wait(500);

  // Phase 2: Boolean
  if (methods.includes("boolean")) {
    phases.boolean = { status: "running", score: 0 };
    onPhaseUpdate?.({ ...phases });
    addLog("INFO", "Starting Boolean-Based Detection");
    await wait(800);
    addLog("INFO", `Injecting: ${parameterName}=1' OR '1'='1`);
    await wait(1000);
    addLog("PASS", "Boolean TRUE payload returned different response (3.8KB vs 3.2KB)");
    await wait(600);
    addLog("INFO", `Injecting: ${parameterName}=1' AND '1'='2`);
    await wait(900);
    addLog("PASS", "Boolean FALSE payload confirmed response variation");
    phases.boolean = { status: "completed", score: 85 };
    onPhaseUpdate?.({ ...phases });
    await wait(500);
  }

  // Phase 3: Error
  if (methods.includes("error")) {
    phases.error = { status: "running", score: 0 };
    onPhaseUpdate?.({ ...phases });
    addLog("INFO", "Starting Error-Based Detection");
    await wait(800);
    addLog("INFO", `Injecting: ${parameterName}=1'`);
    await wait(1200);
    addLog("PASS", 'SQL error pattern detected: "You have an error in your SQL syntax"');
    await wait(700);
    addLog("INFO", `Injecting: ${parameterName}=1' UNION SELECT NULL--`);
    await wait(900);
    addLog("PASS", "UNION-based error response confirmed");
    phases.error = { status: "completed", score: 90 };
    onPhaseUpdate?.({ ...phases });
    await wait(500);
  }

  // Phase 4: Response Analysis
  if (methods.includes("response")) {
    phases.response = { status: "running", score: 0 };
    onPhaseUpdate?.({ ...phases });
    addLog("INFO", "Starting Response Analysis");
    await wait(800);
    addLog("INFO", "Comparing response lengths across payloads");
    await wait(1000);
    addLog("PASS", "Response length variation: 18.7% deviation detected");
    await wait(600);
    addLog("INFO", "Comparing HTTP status, headers, and content structure");
    await wait(800);
    addLog("PASS", "Injected responses show consistent structural variation from baseline");
    phases.response = { status: "completed", score: 78 };
    onPhaseUpdate?.({ ...phases });
    await wait(500);
  }

  // Phase 5: Cross Validation
  phases.validation = { status: "running", score: 0 };
  onPhaseUpdate?.({ ...phases });
  addLog("INFO", "Initiating Cross Validation of all findings");
  await wait(1000);
  const passedMethods = methods.filter((m) => phases[m]?.score > 70);
  addLog("INFO", `Methods with positive findings: ${passedMethods.length}/${methods.length}`);
  await wait(800);
  addLog("PASS", "Cross-method correlation: consistent vulnerability indicators");
  await wait(600);
  addLog("PASS", "Validation confidence increased through method agreement");
  phases.validation = { status: "completed", score: 92 };
  onPhaseUpdate?.({ ...phases });
  await wait(500);

  // Phase 6: Final
  phases.final = { status: "running", score: 0 };
  onPhaseUpdate?.({ ...phases });
  addLog("INFO", "Computing final detection verdict");
  await wait(1200);

  const avgScore = Object.values(phases)
    .filter((p) => p.score)
    .reduce((sum, p) => sum + p.score, 0) / Object.keys(phases).length;
  const confidence = Math.round(avgScore);
  const isVulnerable = confidence >= 70;
  const severity = confidence >= 85 ? "high" : confidence >= 60 ? "medium" : "low";

  addLog("INFO", `Confidence Score: ${confidence}%`);
  await wait(600);
  addLog(
    isVulnerable ? "SUCCESS" : "INFO",
    isVulnerable
      ? `SQL Injection VULNERABILITY CONFIRMED — Severity: ${severity.toUpperCase()}`
      : "No SQL Injection vulnerability detected"
  );

  phases.final = { status: "completed", score: confidence };
  onPhaseUpdate?.({ ...phases });

  const result = {
    result: isVulnerable ? "vulnerable" : "not_vulnerable",
    confidence_score: confidence,
    severity: isVulnerable ? severity : "none",
    phases,
    logs,
    evidence: {
      boolean_variation: "18.7%",
      error_pattern: "MySQL syntax error",
      methods_confirmed: passedMethods.length,
      total_methods: methods.length,
    },
  };

  onComplete?.(result);
  return result;
}

export { PHASE_DEFINITIONS };
