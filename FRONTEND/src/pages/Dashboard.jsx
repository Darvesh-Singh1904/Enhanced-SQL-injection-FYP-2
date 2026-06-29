/**
 * Dashboard.jsx
 * ─────────────────────────────────────────────────────────
 * PAGE 1 — Executive overview dashboard.
 * Shows 4 KPI cards, detection charts, and activity feed.
 * Loads real scan data from the Scan entity for KPI values.
 */
import React, { useState, useEffect } from "react";
import { appClient } from "@/api/appClient";
import { ScanSearch, Bug, ShieldCheck, TrendingDown } from "lucide-react";
import KpiCard from "../components/shared/KpiCard";
import DashboardCharts from "../components/dashboard/DashboardCharts";
import ActivityFeed from "../components/dashboard/ActivityFeed";

export default function Dashboard() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    appClient.entities.Scan.list("-created_date", 100)
      .then(setScans)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalScans = scans.length;
  const vulnFound = scans.filter(s => s.result === "vulnerable").length;
  const highConf = scans.filter(s => s.confidence_score >= 85).length;
  const conclusive = scans.filter(s => ["vulnerable", "not_vulnerable"].includes(s.result)).length;
  const conclusiveRate = totalScans ? `${Math.round((conclusive / totalScans) * 100)}%` : "0%";

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-heading font-bold text-foreground">Dashboard</h2>
        <p className="text-sm text-muted-foreground mt-1">Executive overview of detection operations</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={ScanSearch} label="Total Scans" value={totalScans} trend="up" trendLabel="persisted" delay={0} />
        <KpiCard icon={Bug} label="Vulnerabilities Found" value={vulnFound} trend="up" trendLabel="confirmed" delay={0.1} />
        <KpiCard icon={ShieldCheck} label="High Confidence Findings" value={highConf} trend="up" trendLabel=">= 85%" delay={0.2} />
        <KpiCard icon={TrendingDown} label="Conclusive Verdicts" value={conclusiveRate} trend="up" trendLabel="validated" delay={0.3} />
      </div>

      {/* Charts */}
      <DashboardCharts scans={scans} />

      {/* Activity Feed */}
      <ActivityFeed scans={scans} />
    </div>
  );
}
