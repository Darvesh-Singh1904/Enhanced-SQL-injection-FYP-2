import React from "react";
import { motion } from "framer-motion";
import { Globe, ToggleLeft, AlertTriangle, BarChart3, GitMerge, ShieldCheck, Loader2 } from "lucide-react";

const PHASE_CONFIG = [
  { id: "baseline", label: "Baseline Request", icon: Globe, desc: "Send original request and capture baseline response for comparison." },
  { id: "boolean", label: "Boolean-Based Detection", icon: ToggleLeft, desc: "Inject boolean conditions to analyze response behavior." },
  { id: "error", label: "Error-Based Detection", icon: AlertTriangle, desc: "Inject syntax error payloads and check for database error responses." },
  { id: "response", label: "Response Analysis", icon: BarChart3, desc: "Analyze differences in content, length, status code, and error patterns." },
  { id: "validation", label: "Cross Validation", icon: GitMerge, desc: "Correlate independent findings and apply validation rules to confirm SQL injection indicators." },
  { id: "final", label: "Final Validation", icon: ShieldCheck, desc: "Validate the final verdict using the confidence score and collected evidence." },
];

const STATUS_BADGE = {
  completed: { label: "COMPLETED", cls: "bg-success/10 text-success border-success/30" },
  running: { label: "RUNNING", cls: "bg-primary/10 text-primary border-primary/30" },
  failed: { label: "FAILED", cls: "bg-critical/10 text-critical border-critical/30" },
  pending: { label: "PENDING", cls: "bg-muted text-muted-foreground border-border" },
};

const NUMBER_STYLES = {
  completed: "bg-success text-white",
  running: "bg-primary text-white",
  failed: "bg-critical text-white",
  pending: "bg-secondary text-muted-foreground",
};

export default function PipelineVisualizer({ phases }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl flex flex-col h-full"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-border">
        <h3 className="text-sm font-heading font-semibold text-foreground">Validation Pipeline</h3>
      </div>

      {/* Phases */}
      <div className="flex-1 p-4 space-y-1 overflow-y-auto">
        {PHASE_CONFIG.map((phase, idx) => {
          const phaseData = phases[phase.id];
          const status = phaseData?.status || "pending";
          const badge = STATUS_BADGE[status];
          const numStyle = NUMBER_STYLES[status];
          const Icon = phase.icon;
          const isLast = idx === PHASE_CONFIG.length - 1;

          return (
            <div key={phase.id}>
              <div className="flex items-start gap-3 py-2 px-2 rounded-lg hover:bg-secondary/30 transition-colors">
                {/* Number circle */}
                <div className="flex flex-col items-center shrink-0">
                  <motion.div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${numStyle}`}
                    animate={status === "running" ? { scale: [1, 1.1, 1] } : {}}
                    transition={status === "running" ? { repeat: Infinity, duration: 1.2 } : {}}
                  >
                    {status === "running" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : idx + 1}
                  </motion.div>
                  {!isLast && (
                    <div className={`w-px h-4 mt-1 ${status === "completed" ? "bg-success/50" : "bg-border"} transition-colors duration-500`} />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <p className={`text-xs font-semibold uppercase tracking-wide ${status === "pending" ? "text-muted-foreground" : "text-foreground"}`}>
                      {phase.label}
                    </p>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border shrink-0 ${badge.cls}`}>
                      {badge.label}
                      {status === "running" && <span className="ml-1 animate-pulse">●</span>}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{phase.desc}</p>

                  {/* Progress bar for running phase */}
                  {status === "running" && (
                    <div className="mt-2">
                      <div className="h-1 bg-secondary rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-primary rounded-full"
                          initial={{ width: "0%" }}
                          animate={{ width: `${phaseData?.progress || 60}%` }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                      <p className="text-[10px] text-primary font-mono mt-1">{phaseData?.progress || 60}%</p>
                    </div>
                  )}

                  {/* Score for completed */}
                  {status === "completed" && phaseData?.score > 0 && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-[10px] font-mono text-success mt-1"
                    >
                      Score: {phaseData.score}%
                    </motion.p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="px-4 py-2.5 border-t border-border flex items-center gap-4">
        {[
          { color: "bg-success", label: "Completed" },
          { color: "bg-primary", label: "In Progress" },
          { color: "bg-secondary border border-border", label: "Pending" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${item.color}`} />
            <span className="text-[10px] text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
