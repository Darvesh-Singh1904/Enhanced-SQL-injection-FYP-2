/**
 * TargetConfig.jsx
 * ─────────────────────────────────────────────────────────
 * LEFT PANEL of the Detection Workspace.
 * Contains:
 *  - Target URL input
 *  - Parameter Name input
 *  - Detection method checkboxes (Boolean, Error, mandatory Response)
 *  - Advanced settings (timeout, retries, threshold)
 *  - Start Scan button
 */
// @ts-nocheck
import React from "react";
import { motion } from "framer-motion";
import { Play, Settings2, Globe, Code } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export default function TargetConfig({ config, setConfig, onStartScan, isRunning }) {
  const toggleMethod = (method) => {
    if (method === "response") return;
    const methods = config.methods.includes(method)
      ? config.methods.filter(m => m !== method)
      : [...config.methods, method];
    setConfig({ ...config, methods });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-card border border-border rounded-xl p-5 space-y-5 h-full"
    >
      {/* Section: Target */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Globe className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-heading font-semibold text-foreground">Target Configuration</h3>
        </div>
        <div className="space-y-3">
          <div>
            <Label htmlFor="target-url" className="text-xs text-muted-foreground mb-1 block">Target URL</Label>
            <Input
              id="target-url"
              placeholder="https://example.com/page?id=1"
              value={config.targetUrl}
              onChange={(e) => setConfig({ ...config, targetUrl: e.target.value })}
              className="min-h-11 bg-background border-border text-sm"
            />
          </div>
          <div>
            <Label htmlFor="cookies" className="text-xs text-muted-foreground mb-1 block">DVWA Cookies (Optional)</Label>
            <Input
              id="cookies"
              type="password"
              autoComplete="off"
              placeholder="security=low; PHPSESSID=..."
              value={config.cookies}
              onChange={(e) => setConfig({ ...config, cookies: e.target.value })}
              className="min-h-11 bg-background border-border text-sm font-mono"
            />
            <p className="text-[10px] text-muted-foreground mt-1">Used for this scan only. Never stored.</p>
          </div>
          <div>
            <Label htmlFor="parameter-name" className="text-xs text-muted-foreground mb-1 block">Parameter Name</Label>
            <Input
              id="parameter-name"
              placeholder="id"
              value={config.parameterName}
              onChange={(e) => setConfig({ ...config, parameterName: e.target.value })}
              className="min-h-11 bg-background border-border text-sm"
            />
          </div>
        </div>
      </div>

      {/* Section: Methods */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Code className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-heading font-semibold text-foreground">Detection Methods</h3>
        </div>
        <div className="space-y-2.5">
          {[
            { id: "boolean", label: "Boolean-Based Detection" },
            { id: "error", label: "Error-Based Detection" },
            { id: "response", label: "Response Analysis" },
          ].map(({ id, label }) => (
            <div key={id} className="flex items-center gap-2.5">
              <Checkbox
                id={id}
                checked={config.methods.includes(id)}
                disabled={id === "response"}
                onCheckedChange={() => toggleMethod(id)}
              />
              <Label htmlFor={id} className={`text-sm text-foreground ${id === "response" ? "cursor-default" : "cursor-pointer"}`}>{label}{id === "response" ? " (Required)" : ""}</Label>
            </div>
          ))}
        </div>
      </div>

      {/* Section: Advanced */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Settings2 className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-heading font-semibold text-foreground">Advanced Settings</h3>
        </div>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between mb-1">
              <Label className="text-xs text-muted-foreground">Request Timeout</Label>
              <span className="text-xs text-foreground font-mono">{config.timeout}s</span>
            </div>
            <Slider
              value={[config.timeout]}
              onValueChange={([v]) => setConfig({ ...config, timeout: v })}
              min={5} max={30} step={1}
            />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <Label className="text-xs text-muted-foreground">Retry Count</Label>
              <span className="text-xs text-foreground font-mono">{config.retryCount}</span>
            </div>
            <Slider
              value={[config.retryCount]}
              onValueChange={([v]) => setConfig({ ...config, retryCount: v })}
              min={1} max={5} step={1}
            />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <Label className="text-xs text-muted-foreground">Validation Threshold</Label>
              <span className="text-xs text-foreground font-mono">{config.threshold}%</span>
            </div>
            <Slider
              value={[config.threshold]}
              onValueChange={([v]) => setConfig({ ...config, threshold: v })}
              min={50} max={95} step={5}
            />
          </div>
        </div>
      </div>

      {/* Start Button */}
      <Button
        onClick={onStartScan}
        disabled={isRunning || !config.targetUrl || !config.parameterName || !config.methods.some((method) => method === "boolean" || method === "error")}
        className="min-h-11 w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
      >
        {isRunning ? (
          <span className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
            Scanning...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Play className="w-4 h-4" />
            Start Scan
          </span>
        )}
      </Button>
    </motion.div>
  );
}
