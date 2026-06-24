/**
 * StatusBadge.jsx
 * ─────────────────────────────────────────────────────────
 * Scan result status badge: Vulnerable / Not Vulnerable / Inconclusive / Pending.
 */
import React from "react";

const STATUS_STYLES = {
  vulnerable: "bg-critical/10 text-critical border-critical/20",
  not_vulnerable: "bg-success/10 text-success border-success/20",
  inconclusive: "bg-warning/10 text-warning border-warning/20",
  error: "bg-critical/10 text-critical border-critical/20",
  pending: "bg-muted text-muted-foreground border-border",
};

const STATUS_LABELS = {
  vulnerable: "Vulnerable",
  not_vulnerable: "Not Vulnerable",
  inconclusive: "Inconclusive",
  error: "Error",
  pending: "Pending",
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.pending;
  const label = STATUS_LABELS[status] || "Unknown";
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}>
      {label}
    </span>
  );
}
