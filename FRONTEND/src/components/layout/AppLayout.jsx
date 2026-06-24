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
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onToggle={() => setCollapsed(!collapsed)}
      />
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <TopBar sidebarCollapsed={collapsed} onMenuToggle={() => setMobileOpen(true)} />

      {/* Main content area — offset by sidebar width + topbar height */}
      <main
        className={`min-h-screen pt-16 transition-[margin] duration-200 ${collapsed ? "lg:ml-[72px]" : "lg:ml-[240px]"}`}
      >
        <div className="p-4 sm:p-5 lg:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
