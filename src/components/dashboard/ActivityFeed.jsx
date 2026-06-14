/**
 * ActivityFeed.jsx
 * ─────────────────────────────────────────────────────────
 * Recent scan activity feed with timestamped entries.
 * Each entry has an icon and color based on activity type.
 */
import React from "react";
import { motion } from "framer-motion";
import { CheckCircle, AlertTriangle, Shield, FileText } from "lucide-react";

const ACTIVITIES = [
  { icon: Shield, color: "text-primary", label: "Boolean Detection completed", time: "2 min ago", bg: "bg-primary/10" },
  { icon: CheckCircle, color: "text-success", label: "Error Detection completed", time: "4 min ago", bg: "bg-success/10" },
  { icon: CheckCircle, color: "text-success", label: "Cross Validation passed", time: "5 min ago", bg: "bg-success/10" },
  { icon: FileText, color: "text-primary", label: "Report generated — scan #1042", time: "8 min ago", bg: "bg-primary/10" },
  { icon: AlertTriangle, color: "text-warning", label: "Medium severity finding on /api/users", time: "12 min ago", bg: "bg-warning/10" },
  { icon: Shield, color: "text-primary", label: "New scan initiated — target: example.com", time: "15 min ago", bg: "bg-primary/10" },
  { icon: CheckCircle, color: "text-success", label: "Response Analysis completed", time: "18 min ago", bg: "bg-success/10" },
  { icon: FileText, color: "text-primary", label: "PDF report exported for scan #1041", time: "22 min ago", bg: "bg-primary/10" },
];

export default function ActivityFeed() {
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-heading font-semibold text-foreground mb-4">Recent Activity</h3>
      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        {ACTIVITIES.map((activity, i) => {
          const Icon = activity.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-3"
            >
              <div className={`w-7 h-7 rounded-md ${activity.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                <Icon className={`w-3.5 h-3.5 ${activity.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground leading-tight">{activity.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}