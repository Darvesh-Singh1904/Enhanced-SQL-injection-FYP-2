/**
 * Methodology.jsx
 * ─────────────────────────────────────────────────────────
 * PAGE 4 — Research Methodology visualization.
 *
 * Critical for FYP presentation. Shows the multi-phase
 * validation workflow as 6 animated step cards with
 * explanations. Designed to help examiners immediately
 * understand the research contribution.
 *
 * Each card shows:
 *  - Step number
 *  - Phase name
 *  - Technical explanation
 *  - Key technique used
 *  - How it reduces false positives
 */
import React from "react";
import { motion } from "framer-motion";
import {
  Globe, ToggleLeft, AlertTriangle, BarChart3, GitMerge, ShieldCheck,
  ArrowDown, Lightbulb
} from "lucide-react";

const METHODOLOGY_STEPS = [
  {
    step: 1,
    icon: Globe,
    title: "Baseline Request",
    subtitle: "Establish Normal Behavior",
    description: "The system first sends a legitimate request to the target URL with the specified parameter. This captures the normal application response including status code, content length, response time, and page structure.",
    technique: "HTTP fingerprinting & response baselining",
    fpReduction: "Provides the reference point for all subsequent comparisons, preventing context-less detection.",
  },
  {
    step: 2,
    icon: ToggleLeft,
    title: "Boolean-Based Detection",
    subtitle: "Logical Injection Testing",
    description: "Injects boolean-based SQL payloads (e.g., OR 1=1, AND 1=2) and compares application responses. A true SQL injection vulnerability will show different responses for logically true vs. false conditions.",
    technique: "Boolean condition differentiation analysis",
    fpReduction: "Requires consistent response variation across multiple boolean pairs, filtering random page changes.",
  },
  {
    step: 3,
    icon: AlertTriangle,
    title: "Error-Based Detection",
    subtitle: "Database Error Triggering",
    description: "Sends malformed SQL syntax to intentionally trigger database error messages. The system matches against known error patterns from MySQL, PostgreSQL, MSSQL, Oracle, and SQLite databases.",
    technique: "Database error pattern matching (regex-based)",
    fpReduction: "Matches only verified database-specific error strings, not generic application errors.",
  },
  {
    step: 4,
    icon: BarChart3,
    title: "Response Analysis",
    subtitle: "Behavioral Comparison",
    description: "Performs deep analysis of response characteristics including content length differences, response timing variations, HTTP header changes, and content structure modifications between baseline and injected requests.",
    technique: "Statistical response deviation analysis",
    fpReduction: "Uses percentage-based thresholds rather than absolute values to account for dynamic content.",
  },
  {
    step: 5,
    icon: GitMerge,
    title: "Cross Validation",
    subtitle: "Multi-Method Correlation",
    description: "Correlates findings across all detection methods. A vulnerability is only escalated when multiple independent methods agree. This cross-referencing eliminates isolated false signals from any single detection technique.",
    technique: "Weighted consensus scoring across methods",
    fpReduction: "Core innovation — requires method agreement, dramatically reducing single-method false positives.",
  },
  {
    step: 6,
    icon: ShieldCheck,
    title: "Final Detection Decision",
    subtitle: "Confidence-Based Verdict",
    description: "Computes a final confidence score based on weighted contributions from all detection phases. The system produces a verdict (Vulnerable / Not Vulnerable / Inconclusive) with severity rating based on the validation threshold.",
    technique: "Weighted confidence aggregation with threshold gating",
    fpReduction: "Threshold-gated output ensures only high-confidence findings are reported as vulnerabilities.",
  },
];

export default function Methodology() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-xl font-heading font-bold text-foreground">Research Methodology</h2>
        <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
          Enhanced SQL Injection detection through structured multi-phase validation.
          Each phase contributes to reducing false positives and improving detection reliability.
        </p>
      </motion.div>

      {/* Core Enhancement Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-primary/5 border border-primary/20 rounded-xl p-5 flex items-start gap-4"
      >
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Lightbulb className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="text-sm font-heading font-semibold text-foreground">Core Research Contribution</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Structured multi-phase validation to reduce false positives and improve detection reliability.
            Unlike traditional single-pass scanners, this system validates findings through multiple independent
            detection methods and requires cross-method agreement before confirming a vulnerability.
          </p>
        </div>
      </motion.div>

      {/* Steps */}
      <div className="space-y-0">
        {METHODOLOGY_STEPS.map((step, i) => {
          const Icon = step.icon;
          const isLast = i === METHODOLOGY_STEPS.length - 1;

          return (
            <div key={step.step}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-xl p-6 relative"
              >
                <div className="flex items-start gap-5">
                  {/* Step Number + Icon */}
                  <div className="flex flex-col items-center shrink-0">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-primary mt-1">STEP {step.step}</span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 space-y-3">
                    <div>
                      <h3 className="text-base font-heading font-semibold text-foreground">{step.title}</h3>
                      <p className="text-xs text-primary font-medium">{step.subtitle}</p>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-3 pt-1">
                      <div className="bg-secondary rounded-lg px-3 py-2 flex-1 min-w-48">
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-0.5">Technique</p>
                        <p className="text-xs text-foreground">{step.technique}</p>
                      </div>
                      <div className="bg-success/5 border border-success/10 rounded-lg px-3 py-2 flex-1 min-w-48">
                        <p className="text-[10px] uppercase tracking-wider text-success font-medium mb-0.5">False Positive Reduction</p>
                        <p className="text-xs text-foreground">{step.fpReduction}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Arrow connector */}
              {!isLast && (
                <div className="flex justify-center py-2">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.1 + 0.05 }}
                  >
                    <ArrowDown className="w-5 h-5 text-primary/40" />
                  </motion.div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}