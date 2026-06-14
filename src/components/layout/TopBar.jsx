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
      className={`fixed top-0 right-0 left-0 z-30 h-16 border-b border-border bg-background/90 backdrop-blur-xl flex items-center justify-between gap-3 px-4 transition-[left] duration-200 sm:px-5 lg:px-6 ${sidebarCollapsed ? "lg:left-[72px]" : "lg:left-[240px]"}`}
    >
      {/* Left: Mobile menu + Title */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onMenuToggle}
          className="grid min-h-11 min-w-11 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 lg:hidden"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-heading font-semibold text-foreground leading-tight">
            Enhanced SQL Injection Detection
          </h1>
          <p className="hidden text-xs text-muted-foreground sm:block">
            Multi-Phase Validation Platform
          </p>
        </div>
      </div>

      {/* Right: Status + Profile */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {/* Scan Status */}
        <div className="flex min-h-9 items-center gap-2 rounded-full border border-border bg-secondary px-2.5 py-1.5 sm:px-3">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" aria-hidden="true"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
          </span>
          <span className="hidden text-xs font-medium text-muted-foreground sm:inline">System Ready</span>
          <span className="text-xs font-medium text-muted-foreground sm:hidden">Ready</span>
        </div>

        {/* Profile placeholder */}
        <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center" aria-label="Demo analyst profile">
          <User className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
        </div>
      </div>
    </header>
  );
}
