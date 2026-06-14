/**
 * TopBar.jsx
 * ─────────────────────────────────────────────────────────
 * Top navigation bar showing:
 *  - Project title
 *  - Scan status indicator (pulse animation when running)
 *  - User profile placeholder
 */
import React from "react";
import { User, Menu } from "lucide-react";

export default function TopBar({ sidebarCollapsed, onMenuToggle }) {
  return (
    <header
      className="fixed top-0 right-0 z-30 h-16 border-b border-border bg-background/80 backdrop-blur-xl flex items-center justify-between px-6 transition-all duration-200"
      style={{ left: sidebarCollapsed ? 72 : 240 }}
    >
      {/* Left: Mobile menu + Title */}
      <div className="flex items-center gap-4">
        <button onClick={onMenuToggle} className="lg:hidden text-muted-foreground">
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-sm font-heading font-semibold text-foreground leading-tight">
            Enhanced SQL Injection Detection
          </h1>
          <p className="text-xs text-muted-foreground">
            Multi-Phase Validation Platform
          </p>
        </div>
      </div>

      {/* Right: Status + Profile */}
      <div className="flex items-center gap-4">
        {/* Scan Status */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary border border-border">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
          </span>
          <span className="text-xs font-medium text-muted-foreground">System Ready</span>
        </div>

        {/* Profile placeholder */}
        <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center">
          <User className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}
