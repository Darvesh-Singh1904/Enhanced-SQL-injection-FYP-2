import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Terminal } from "lucide-react";

const LEVEL_STYLES = {
  INFO:    { text: "text-primary",          bg: "bg-primary/10",  label: "INFO" },
  DEBUG:   { text: "text-muted-foreground", bg: "",               label: "DEBUG" },
  PASS:    { text: "text-success",          bg: "bg-success/10",  label: "PASS" },
  SUCCESS: { text: "text-success",          bg: "bg-success/10",  label: "SUCCESS" },
  WARN:    { text: "text-warning",          bg: "bg-warning/10",  label: "WARN" },
  ERROR:   { text: "text-critical",         bg: "bg-critical/10", label: "ERROR" },
};

function parseLog(entry) {
  const match = entry.match(/\[([^\]]+)\]\s*\[([^\]]+)\]\s*(.*)/);
  if (!match) return { time: "", level: "INFO", message: entry };
  return { time: match[1], level: match[2].toUpperCase(), message: match[3] };
}

export default function LogConsole({ logs }) {
  const scrollRef = useRef(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [levelFilter, setLevelFilter] = useState("ALL");

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const isStreaming = logs.length > 0;
  const filtered = levelFilter === "ALL" ? logs : logs.filter(l => parseLog(l).level === levelFilter);

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-card border border-border rounded-xl flex flex-col h-full"
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <Terminal className="w-4 h-4 text-primary shrink-0" />
        <h3 className="text-sm font-heading font-semibold text-foreground">Live Detection Logs</h3>
        <div className="ml-auto flex items-center gap-2">
          {isStreaming && (
            <span className="flex items-center gap-1.5 text-xs text-success">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              Streaming
            </span>
          )}
          <span className="text-xs text-muted-foreground font-mono">{logs.length}</span>
        </div>
      </div>

      {/* Log entries */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-3 space-y-px font-mono text-[11px] min-h-0"
        style={{ minHeight: "300px", maxHeight: "480px" }}
      >
        {filtered.length === 0 ? (
          <p className="text-muted-foreground text-center py-12 text-xs">
            Awaiting scan initiation...
          </p>
        ) : (
          filtered.map((entry, i) => {
            const { time, level, message } = parseLog(entry);
            const style = LEVEL_STYLES[level] || LEVEL_STYLES.INFO;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.1 }}
                className={`flex gap-2 leading-relaxed px-2 py-0.5 rounded ${level === "WARN" || level === "ERROR" || level === "SUCCESS" ? style.bg : ""}`}
              >
                <span className="text-muted-foreground shrink-0 w-[72px]">{time}</span>
                <span className={`shrink-0 w-14 font-semibold ${style.text}`}>{level}</span>
                <span className={`${style.text} break-all`}>{message}</span>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Footer controls */}
      <div className="px-4 py-2.5 border-t border-border flex items-center gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={(e) => setAutoScroll(e.target.checked)}
            className="w-3.5 h-3.5 accent-primary"
          />
          <span className="text-xs text-muted-foreground">Auto-scroll</span>
        </label>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Log Level:</span>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="text-xs bg-secondary border border-border rounded px-2 py-0.5 text-foreground focus:outline-none"
          >
            {["ALL", "INFO", "DEBUG", "PASS", "SUCCESS", "WARN", "ERROR"].map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>
    </motion.div>
  );
}