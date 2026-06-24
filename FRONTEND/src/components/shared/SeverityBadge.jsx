/**
 * SeverityBadge.jsx
 * ─────────────────────────────────────────────────────────
 * Renders a color-coded severity badge (High/Medium/Low/None).
 * Color system follows cybersecurity conventions:
 *   High → Red, Medium → Amber, Low → Blue, None → Gray
 */
import React from "react";

const SEVERITY_STYLES = {
  high: "bg-critical/10 text-critical border-critical/20",
  medium: "bg-warning/10 text-warning border-warning/20",
  low: "bg-primary/10 text-primary border-primary/20",
  none: "bg-muted text-muted-foreground border-border",
};

export default function SeverityBadge({ severity }) {
  const style = SEVERITY_STYLES[severity] || SEVERITY_STYLES.none;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}>
      {severity ? severity.charAt(0).toUpperCase() + severity.slice(1) : "N/A"}
    </span>
  );
}