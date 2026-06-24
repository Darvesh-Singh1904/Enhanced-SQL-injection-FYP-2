import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle, FileText, Shield } from "lucide-react";

function relativeTime(value) {
  const seconds = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;
  return `${Math.floor(seconds / 86400)} day ago`;
}

export default function ActivityFeed({ scans = [] }) {
  const activities = scans.slice(0, 8).map((scan) => {
    if (scan.status === "error") return { icon: AlertTriangle, color: "text-critical", bg: "bg-critical/10", label: `Scan error — ${scan.id}`, time: relativeTime(scan.updated_date) };
    if (scan.result === "vulnerable") return { icon: Shield, color: "text-critical", bg: "bg-critical/10", label: `Vulnerability confirmed — ${scan.id}`, time: relativeTime(scan.completed_date || scan.updated_date) };
    if (scan.result === "inconclusive") return { icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10", label: `Inconclusive evidence — ${scan.id}`, time: relativeTime(scan.completed_date || scan.updated_date) };
    if (scan.status === "completed") return { icon: CheckCircle, color: "text-success", bg: "bg-success/10", label: `Scan completed — ${scan.id}`, time: relativeTime(scan.completed_date || scan.updated_date) };
    return { icon: FileText, color: "text-primary", bg: "bg-primary/10", label: `Scan started — ${scan.id}`, time: relativeTime(scan.created_date) };
  });

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-heading font-semibold text-foreground mb-4">Recent Activity</h3>
      {activities.length === 0 ? (
        <p className="text-sm text-muted-foreground py-6 text-center">No scan activity yet.</p>
      ) : (
        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {activities.map((activity, index) => {
            const Icon = activity.icon;
            return <motion.div key={`${activity.label}-${index}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }} className="flex items-start gap-3"><div className={`w-7 h-7 rounded-md ${activity.bg} flex items-center justify-center shrink-0 mt-0.5`}><Icon className={`w-3.5 h-3.5 ${activity.color}`} /></div><div className="flex-1 min-w-0"><p className="text-sm text-foreground leading-tight">{activity.label}</p><p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p></div></motion.div>;
          })}
        </div>
      )}
    </div>
  );
}
