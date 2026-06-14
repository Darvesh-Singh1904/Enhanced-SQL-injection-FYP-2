/**
 * AppLayout.jsx
 * ─────────────────────────────────────────────────────────
 * Root layout wrapper that combines Sidebar + TopBar.
 * Uses React Router <Outlet /> so all child routes render
 * inside the main content area with proper padding.
 */
import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <TopBar sidebarCollapsed={collapsed} onMenuToggle={() => setCollapsed(!collapsed)} />

      {/* Main content area — offset by sidebar width + topbar height */}
      <main
        className="pt-16 min-h-screen transition-all duration-200"
        style={{ marginLeft: collapsed ? 72 : 240 }}
      >
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}