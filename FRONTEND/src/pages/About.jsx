/**
 * About.jsx
 * ─────────────────────────────────────────────────────────
 * PAGE 5 — About Project page.
 *
 * Shows:
 *  - Project overview and purpose
 *  - Research contribution summary
 *  - Key features list
 *  - Tech stack showcase
 */
import React from "react";
import { motion } from "framer-motion";
import {
  Shield, Target, CheckCircle, Layers, Zap,
  Code2, BarChart3, Lock, GitBranch
} from "lucide-react";

const FEATURES = [
  { icon: Target, title: "Multi-Phase Detection", desc: "Sequential detection pipeline with 6 validation phases for comprehensive testing." },
  { icon: CheckCircle, title: "False Positive Reduction", desc: "Cross-method validation dramatically reduces false positive rates compared to single-pass scanners." },
  { icon: Layers, title: "Multiple Detection Methods", desc: "Boolean-based, error-based, and response analysis techniques working in concert." },
  { icon: BarChart3, title: "Confidence Scoring", desc: "Weighted confidence aggregation provides quantified trust in detection results." },
  { icon: Lock, title: "Evidence Collection", desc: "Comprehensive evidence gathering for each detection phase to support findings." },
  { icon: GitBranch, title: "Cross Validation", desc: "Innovative cross-method correlation ensures only verified vulnerabilities are reported." },
];

const TECH_STACK = [
  { label: "Frontend", items: ["React", "TailwindCSS", "shadcn/ui", "Framer Motion"] },
  { label: "Data", items: ["React Query", "Local Scan Store", "JSON Export"] },
  { label: "Charts", items: ["Recharts", "Custom Visualizations"] },
  { label: "Detection", items: ["Multi-Phase Pipeline", "Pattern Matching", "Statistical Analysis"] },
];

export default function About() {
  return (
    <div className="space-y-8 max-w-4xl">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-xl p-8"
      >
        <div className="flex items-start gap-5">
          <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
            <Shield className="w-7 h-7 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground leading-tight">
              Enhanced Detection of SQL Injection in Web Applications
            </h1>
            <p className="text-sm text-primary font-medium mt-1">Final Year Project — Cybersecurity Research</p>
            <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
              This project presents an enhanced approach to SQL Injection detection that improves upon
              traditional scanning techniques by implementing a structured multi-phase validation pipeline.
              The system reduces false positive rates while maintaining high detection accuracy through
              cross-method correlation and confidence-based decision making.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Research Contribution */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-primary/5 border border-primary/20 rounded-xl p-6"
      >
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-heading font-semibold text-foreground">Core Enhancement</h3>
        </div>
        <p className="text-lg font-heading font-semibold text-foreground">
          "Structured multi-phase validation to reduce false positives and improve detection reliability."
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Unlike conventional single-pass SQL injection scanners that produce high false positive rates,
          this system employs a six-phase detection pipeline where each phase builds upon the previous
          findings. The cross-validation step ensures that only vulnerabilities confirmed by multiple
          independent detection methods are reported, significantly improving reliability.
        </p>
      </motion.div>

      {/* Features Grid */}
      <div>
        <h3 className="text-sm font-heading font-semibold text-foreground mb-4">Key Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.05 }}
                className="bg-card border border-border rounded-xl p-4 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{f.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Tech Stack */}
      <div>
        <h3 className="text-sm font-heading font-semibold text-foreground mb-4">Technology Stack</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TECH_STACK.map((group, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className="bg-card border border-border rounded-xl p-4"
            >
              <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">{group.label}</p>
              <div className="space-y-1.5">
                {group.items.map((item, j) => (
                  <div key={j} className="flex items-center gap-2">
                    <Code2 className="w-3 h-3 text-muted-foreground" />
                    <span className="text-sm text-foreground">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
