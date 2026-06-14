/**
 * KpiCard.jsx
 * ─────────────────────────────────────────────────────────
 * Reusable KPI metric card with icon, label, value,
 * and optional trend indicator. Animated on mount.
 */
import React from "react";
import { motion } from "framer-motion";

export default function KpiCard({ icon: Icon, label, value, trend, trendLabel, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        {trend && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
            trend === "up" ? "bg-success/10 text-success" : "bg-critical/10 text-critical"
          }`}>
            {trendLabel}
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-heading font-bold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      </div>
    </motion.div>
  );
}