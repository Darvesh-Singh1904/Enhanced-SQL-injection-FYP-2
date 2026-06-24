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

const RESULT_COLORS = ["#EF4444", "#22C55E", "#F59E0B", "#64748B"];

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

export default function DashboardCharts({ scans = [] }) {
  const trendMap = new Map();
  scans.forEach((scan) => {
    const date = new Date(scan.created_date);
    const key = Number.isNaN(date.getTime()) ? "Unknown" : date.toLocaleDateString("en", { month: "short", day: "numeric" });
    const current = trendMap.get(key) || { date: key, scans: 0, vulnerabilities: 0 };
    current.scans += 1;
    if (scan.result === "vulnerable") current.vulnerabilities += 1;
    trendMap.set(key, current);
  });
  const trendData = [...trendMap.values()].slice(-14);
  const methodData = ["boolean", "error", "response"].map((method) => ({
    method: method.charAt(0).toUpperCase() + method.slice(1),
    count: scans.filter((scan) => scan.detection_methods?.includes(method)).length,
  }));
  const resultData = ["vulnerable", "not_vulnerable", "inconclusive", "error"].map((result) => ({
    name: result.replace("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase()),
    value: scans.filter((scan) => scan.result === result).length,
  }));
  const pieData = resultData.some((item) => item.value) ? resultData : [{ name: "No scans", value: 1 }];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* 1. Detection Success Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-card border border-border rounded-xl p-5 lg:col-span-2"
      >
        <h3 className="text-sm font-heading font-semibold text-foreground mb-4">Scan and Detection Trend</h3>
        <p className="sr-only">Scan and vulnerable verdict counts grouped by scan date.</p>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={trendData}>
            <defs>
              <linearGradient id="gradDetections" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 28%, 18%)" />
            <XAxis dataKey="date" tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Area type="monotone" dataKey="scans" stroke="#3B82F6" fill="url(#gradDetections)" strokeWidth={2} name="Scans" />
            <Area type="monotone" dataKey="vulnerabilities" stroke="#EF4444" fill="none" strokeWidth={1.5} strokeDasharray="4 4" name="Vulnerable" />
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
        <h3 className="text-sm font-heading font-semibold text-foreground mb-4">Verdict Distribution</h3>
        <p className="sr-only">Distribution of persisted scan verdicts.</p>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
              {pieData.map((_, i) => (
                <Cell key={i} fill={pieData[0].name === "No scans" ? "#64748B" : RESULT_COLORS[i]} />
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
        <p className="sr-only">Usage counts for each detection and analysis method.</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={methodData} barSize={40}>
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
