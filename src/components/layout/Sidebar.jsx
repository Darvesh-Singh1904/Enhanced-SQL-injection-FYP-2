/**
 * Sidebar.jsx
 * ─────────────────────────────────────────────────────────
 * Collapsible sidebar navigation for the SQLShield platform.
 * Uses Lucide icons + active route highlighting.
 * Collapses to icon-only on mobile / when toggled.
 */
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Crosshair,
  FileText,
  BookOpen,
  Info,
  ChevronLeft,
  ChevronRight,
  Shield
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Detection", path: "/detection", icon: Crosshair },
  { label: "Reports", path: "/reports", icon: FileText },
  { label: "Methodology", path: "/methodology", icon: BookOpen },
  { label: "About", path: "/about", icon: Info },
];

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile, onToggle }) {
  const { pathname } = useLocation();

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className={`
        fixed left-0 top-0 bottom-0 z-40 flex-col bg-sidebar border-r border-sidebar-border
        transition-transform duration-200 lg:translate-x-0
        ${mobileOpen ? "flex" : "hidden lg:flex"}
        ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
      aria-label="Primary navigation"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
          <Shield className="w-4 h-4 text-primary" aria-hidden="true" />
        </div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-heading font-bold text-foreground text-sm tracking-wide"
          >
            SQLShield
          </motion.span>
        )}
      </div>

      {/* Nav Links */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {NAV_ITEMS.map(({ label, path, icon: Icon }) => {
          const isActive = pathname === path;
          return (
            <Link
              key={path}
              to={path}
              onClick={onCloseMobile}
              aria-current={isActive ? "page" : undefined}
              className={`
                group relative flex min-h-11 items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                transition-colors duration-150
                ${isActive
                  ? "bg-primary/10 text-primary"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }
              `}
            >
              <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? "text-primary" : ""}`} aria-hidden="true" />
              {!collapsed ? <span>{label}</span> : <span className="sr-only">{label}</span>}
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute left-0 w-[3px] h-6 bg-primary rounded-r-full"
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        type="button"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={onToggle}
        className="hidden min-h-12 items-center justify-center border-t border-sidebar-border text-sidebar-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 lg:flex"
      >
        {collapsed ? <ChevronRight className="w-4 h-4" aria-hidden="true" /> : <ChevronLeft className="w-4 h-4" aria-hidden="true" />}
      </button>
    </motion.aside>
  );
}
