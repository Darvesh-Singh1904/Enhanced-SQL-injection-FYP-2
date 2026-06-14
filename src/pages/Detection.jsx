import React, { useState } from "react";
import { appClient } from "@/api/appClient";
import { useToast } from "@/components/ui/use-toast";
import { runScanSimulation } from "../lib/scanSimulator";
import TargetConfig from "../components/detection/TargetConfig";
import PipelineVisualizer from "../components/detection/PipelineVisualizer";
import LogConsole from "../components/detection/LogConsole";
import { Activity, ShieldAlert, Target, TrendingUp } from "lucide-react";

const DEFAULT_CONFIG = {
  targetUrl: "",
  parameterName: "",
  methods: ["boolean", "error", "response"],
  timeout: 10,
  retryCount: 3,
  threshold: 70,
};

const KPI_CARDS = [
  {
    icon: Activity,
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    label: "TOTAL SCANS",
    value: "1,248",
    trend: "↑ 18.6% vs last 7 days",
    trendColor: "text-success",
  },
  {
    icon: ShieldAlert,
    iconBg: "bg-critical/10",
    iconColor: "text-critical",
    label: "VULNERABILITIES FOUND",
    value: "312",
    trend: "↑ 24.3% vs last 7 days",
    trendColor: "text-critical",
  },
  {
    icon: Target,
    iconBg: "bg-warning/10",
    iconColor: "text-warning",
    label: "HIGH CONFIDENCE FINDINGS",
    value: "267",
    trend: "85.6% of total findings",
    trendColor: "text-muted-foreground",
  },
  {
    icon: TrendingUp,
    iconBg: "bg-success/10",
    iconColor: "text-success",
    label: "FALSE POSITIVE REDUCTION",
    value: "89.7%",
    trend: "vs. Traditional Approaches",
    trendColor: "text-muted-foreground",
  },
];

export default function Detection() {
  const { toast } = useToast();
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [isRunning, setIsRunning] = useState(false);
  const [phases, setPhases] = useState({});
  const [logs, setLogs] = useState([]);

  const handleStartScan = async () => {
    setIsRunning(true);
    setPhases({});
    setLogs([]);

    await runScanSimulation({
      targetUrl: config.targetUrl,
      parameterName: config.parameterName,
      methods: config.methods,
      onPhaseUpdate: (p) => setPhases({ ...p }),
      onLog: (_, allLogs) => setLogs([...allLogs]),
      onComplete: async (result) => {
        setIsRunning(false);
        try {
          await appClient.entities.Scan.create({
            target_url: config.targetUrl,
            parameter_name: config.parameterName,
            status: "completed",
            detection_methods: config.methods,
            confidence_score: result.confidence_score,
            severity: result.severity,
            result: result.result,
            phases: result.phases,
            logs: result.logs,
            evidence: result.evidence,
            request_timeout: config.timeout,
            retry_count: config.retryCount,
            validation_threshold: config.threshold,
          });
        } catch (e) {}

        toast({
          title: result.result === "vulnerable" ? "Vulnerability detected" : "Scan complete",
          description: `Confidence: ${result.confidence_score}% — ${result.result === "vulnerable" ? `Severity: ${result.severity.toUpperCase()}` : "No vulnerability found"}`,
        });
      },
    });
  };

  const scanStatus = isRunning ? "IN PROGRESS" : logs.length > 0 ? "COMPLETED" : "IDLE";
  const statusColor = isRunning ? "text-warning bg-warning/10 border-warning/30" : logs.length > 0 ? "text-success bg-success/10 border-success/30" : "text-muted-foreground bg-muted border-border";

  return (
    <div className="space-y-4">
      {/* Status Bar */}
      <div className="flex flex-col gap-2 bg-card border border-border rounded-xl px-4 py-2.5 sm:flex-row sm:items-center sm:gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${isRunning ? "bg-warning animate-pulse" : logs.length > 0 ? "bg-success" : "bg-muted-foreground"}`} />
          <span className="text-xs text-muted-foreground">Scan Status:</span>
          <span className={`text-xs font-semibold font-mono px-2 py-0.5 rounded border ${statusColor}`}>{scanStatus}</span>
        </div>
        {config.targetUrl && (
          <div className="flex min-w-0 items-center gap-2 sm:ml-4">
            <span className="text-xs text-muted-foreground">Target:</span>
            <span className="text-xs font-mono text-foreground truncate max-w-xs">{config.targetUrl}</span>
          </div>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {KPI_CARDS.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-card border border-border rounded-xl p-4 flex items-start gap-3">
              <div className={`w-9 h-9 rounded-lg ${card.iconBg} flex items-center justify-center shrink-0`}>
                <Icon className={`w-4 h-4 ${card.iconColor}`} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-muted-foreground tracking-wider uppercase">{card.label}</p>
                <p className="text-xl font-bold text-foreground font-heading leading-tight mt-0.5">{card.value}</p>
                <p className={`text-xs mt-0.5 ${card.trendColor}`}>{card.trend}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Three-panel workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-3">
          <TargetConfig
            config={config}
            setConfig={setConfig}
            onStartScan={handleStartScan}
            isRunning={isRunning}
          />
        </div>
        <div className="lg:col-span-4">
          <PipelineVisualizer phases={phases} />
        </div>
        <div className="lg:col-span-5">
          <LogConsole logs={logs} />
        </div>
      </div>

      {/* Bottom banner */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <Target className="w-3.5 h-3.5 text-primary" />
          </div>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Multi-Phase Validation Advantage</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Reduces False Positives", desc: "Eliminates noise through sequential validation and cross-verification." },
            { title: "Increases Confidence", desc: "Multi-dimensional analysis ensures high-confidence findings." },
            { title: "Provides Evidence", desc: "Each phase builds evidence for transparent reporting." },
            { title: "Improves Reliability", desc: "Proven approach with 89.7% reduction in false positives." },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <div className="w-5 h-5 rounded-full bg-success/10 flex items-center justify-center shrink-0 mt-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-success" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
