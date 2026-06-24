// @ts-nocheck
/**
 * Reports.jsx
 * ─────────────────────────────────────────────────────────
 * PAGE 3 — Reports list showing all completed scans.
 *
 * Columns: Scan ID, Target, Detection Methods, Confidence,
 *          Result, Date, Actions (View / Export).
 *
 * Click "View" to expand inline scan detail with evidence,
 * phases, and severity information.
 */
import React, { useState, useEffect } from "react";
import { appClient } from "@/api/appClient";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, FileJson, ChevronUp, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import SeverityBadge from "../components/shared/SeverityBadge";
import StatusBadge from "../components/shared/StatusBadge";

const formatReportDate = (value) =>
  new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));

export default function Reports() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    appClient.entities.Scan.list("-created_date", 50)
      .then(setScans)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleExportJson = (scan) => {
    const blob = new Blob([JSON.stringify(scan, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `scan_${scan.id}_report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-heading font-bold text-foreground">Reports</h2>
          <p className="text-sm text-muted-foreground mt-1">Completed scan reports and findings</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <FileText className="w-4 h-4" />
          <span>{scans.length} reports</span>
        </div>
      </div>

      {scans.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-card border border-border rounded-xl p-12 text-center"
        >
          <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-foreground font-medium">No scan reports yet</p>
          <p className="text-sm text-muted-foreground mt-1">Run a detection scan to generate your first report</p>
        </motion.div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <div className="min-w-[900px]">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-3 px-5 py-3 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wider">
            <div className="col-span-1">ID</div>
            <div className="col-span-3">Target</div>
            <div className="col-span-2">Methods</div>
            <div className="col-span-1">Confidence</div>
            <div className="col-span-1">Severity</div>
            <div className="col-span-1">Result</div>
            <div className="col-span-2 text-right">Date</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>

          {/* Table Rows */}
          {scans.map((scan, i) => (
            <motion.div
              key={scan.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <div
                className="grid grid-cols-12 gap-3 px-5 py-3.5 border-b border-border/50 items-center hover:bg-secondary/30 transition-colors cursor-pointer"
                onClick={() => setExpandedId(expandedId === scan.id ? null : scan.id)}
              >
                <div className="col-span-1 text-xs font-mono text-muted-foreground">#{scan.id?.slice(-4)}</div>
                <div className="col-span-3 text-sm text-foreground truncate">{scan.target_url}</div>
                <div className="col-span-2 flex gap-1 flex-wrap">
                  {(scan.detection_methods || []).map(m => (
                    <span key={m} className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                      {m}
                    </span>
                  ))}
                </div>
                <div className="col-span-1">
                  <span className="text-sm font-mono font-semibold text-foreground">{scan.confidence_score}%</span>
                </div>
                <div className="col-span-1"><SeverityBadge severity={scan.severity} /></div>
                <div className="col-span-1"><StatusBadge status={scan.result} /></div>
                <div className="col-span-2 text-xs text-muted-foreground text-right">{formatReportDate(scan.created_date)}</div>
                <div className="col-span-1 flex justify-end gap-1">
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={(e) => { e.stopPropagation(); setExpandedId(scan.id); }}>
                    {expandedId === scan.id ? <ChevronUp className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={(e) => { e.stopPropagation(); handleExportJson(scan); }}>
                    <FileJson className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* Expanded Detail */}
              <AnimatePresence>
                {expandedId === scan.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden bg-background border-b border-border"
                  >
                    <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
                      {/* Target Info */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Target Information</h4>
                        <div className="space-y-1">
                          <p className="text-sm text-foreground">{scan.target_url}</p>
                          <p className="text-xs text-muted-foreground">Parameter: <span className="font-mono text-foreground">{scan.parameter_name}</span></p>
                        </div>
                      </div>

                      {/* Evidence */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Evidence Collected</h4>
                        {scan.evidence && (
                          <div className="space-y-1 text-xs">
                            <p className="text-muted-foreground">Boolean pairs confirmed: <span className="text-foreground font-mono">{(scan.evidence.boolean || []).filter((pair) => pair.positive).length}/{(scan.evidence.boolean || []).length}</span></p>
                            <p className="text-muted-foreground">SQL error families: <span className="text-foreground font-mono">{[...new Set((scan.evidence.error || []).flatMap((probe) => (probe.matches || []).map((match) => match.database)))].join(", ") || "none"}</span></p>
                            <p className="text-muted-foreground">Methods confirmed: <span className="text-foreground font-mono">{scan.evidence.methods_confirmed}/{scan.evidence.total_methods}</span></p>
                            <p className="text-muted-foreground">Responses compared: <span className="text-foreground font-mono">{scan.evidence.response_analysis?.responses_compared || 0}</span></p>
                          </div>
                        )}
                      </div>

                      {/* Confidence */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Final Verdict</h4>
                        <div className="flex items-center gap-3">
                          <div className="text-3xl font-heading font-bold text-foreground">{scan.confidence_score}%</div>
                          <div>
                            <SeverityBadge severity={scan.severity} />
                            <p className="text-xs text-muted-foreground mt-1">Confidence Score</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
          </div>
        </div>
      )}
    </div>
  );
}
