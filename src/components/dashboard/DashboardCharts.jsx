/**
 * DashboardCharts.jsx
 * ─────────────────────────────────────────────────────────
 * Dashboard chart section containing:
 *   1. Detection Success Trend (Area chart)
 *   2. Detection Method Usage (Bar chart)
 *   3. Validation Accuracy (Radial/Pie chart)
 *
 * Uses Recharts with dark theme styling.
 */
import React from "react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

/* ── Mock Data ──────────────────────────── */
const TREND_DATA = [
  { month: "Jan", detections: 12, falsePositives: 5 },
  { month: "Feb", detections: 19, falsePositives: 4 },
  { month: "Mar", detections: 28, falsePositives: 3 },
  { month: "Apr", detections: 35, falsePositives: 2 },
  { month: "May", detections: 42, falsePositives: 2 },
  { month: "Jun", detections: 48, falsePositives: 1 },
];

const METHOD_DATA = [
  { method: "Boolean", count: 142 },
  { method: "Error", count: 118 },
  { method: "Response", count: 95 },
  { method: "Cross Val.", count: 89 },
];

const ACCURACY_DATA = [
  { name: "True Positive", value: 87 },
  { name: "False Positive", value: 8 },
  { name: "Inconclusive", value: 5 },
];
const ACCURACY_COLORS = ["#22C55E", "#EF4444", "#F59E0B"];

/* ── Shared tooltip style ───────────────── */
const tooltipStyle = {
  contentStyle: {
    backgroundColor: "hsl(222, 35%, 11%)",
    border: "1px solid hsl(215, 28%, 22%)",
    borderRadius: "8px",
    fontSize: "12px",
    color: "#fff",
  },
};

export default function DashboardCharts() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* 1. Detection Success Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-card border border-border rounded-xl p-5 lg:col-span-2"
      >
        <h3 className="text-sm font-heading font-semibold text-foreground mb-4">Detection Success Trend</h3>
        <p className="sr-only">Detection trend rises from 12 in January to 48 in June while false positives fall from 5 to 1.</p>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={TREND_DATA}>
            <defs>
              <linearGradient id="gradDetections" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 28%, 18%)" />
            <XAxis dataKey="month" tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Area type="monotone" dataKey="detections" stroke="#3B82F6" fill="url(#gradDetections)" strokeWidth={2} name="Detections" />
            <Area type="monotone" dataKey="falsePositives" stroke="#EF4444" fill="none" strokeWidth={1.5} strokeDasharray="4 4" name="False Positives" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* 2. Validation Accuracy */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-card border border-border rounded-xl p-5"
      >
        <h3 className="text-sm font-heading font-semibold text-foreground mb-4">Validation Accuracy</h3>
        <p className="sr-only">Validation accuracy is 87 percent true positive, 8 percent false positive, and 5 percent inconclusive.</p>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={ACCURACY_DATA} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
              {ACCURACY_DATA.map((_, i) => (
                <Cell key={i} fill={ACCURACY_COLORS[i]} />
              ))}
            </Pie>
            <Tooltip {...tooltipStyle} />
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              iconSize={8}
              formatter={(value) => <span style={{ color: "#94A3B8", fontSize: 11 }}>{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </motion.div>

      {/* 3. Detection Method Usage */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-card border border-border rounded-xl p-5 lg:col-span-3"
      >
        <h3 className="text-sm font-heading font-semibold text-foreground mb-4">Detection Method Usage</h3>
        <p className="sr-only">Boolean detection is the most used method, followed by error detection, response analysis, and cross validation.</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={METHOD_DATA} barSize={40}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 28%, 18%)" />
            <XAxis dataKey="method" tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} name="Usage Count" />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
