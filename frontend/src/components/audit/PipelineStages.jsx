import {
  BrainCircuit,
  CheckCircle2,
  FileSearch,
  FileSpreadsheet,
  ListChecks,
  ShieldAlert,
} from "lucide-react";
import { Badge } from "../ui/Badge";

const PIPELINE_STAGES = [
  {
    key: "planner",
    label: "Planner Agent",
    description: "Breaks objective into 3–8 investigation tasks",
    icon: ListChecks,
    iconColor: "text-sky-600 border-sky-200 bg-sky-50",
  },
  {
    key: "research",
    label: "Research Agent",
    description: "Semantic vector search per task (top-5 chunks)",
    icon: FileSearch,
    iconColor: "text-indigo-600 border-indigo-200 bg-indigo-50",
  },
  {
    key: "analyst",
    label: "Analyst Agent",
    description: "Extracts evidence-backed findings & severity",
    icon: BrainCircuit,
    iconColor: "text-violet-600 border-violet-200 bg-violet-50",
  },
  {
    key: "verification",
    label: "Verification Agent",
    description: "Accepts or rejects proposed findings",
    icon: ShieldAlert,
    iconColor: "text-emerald-600 border-emerald-200 bg-emerald-50",
  },
  {
    key: "report",
    label: "Report Agent",
    description: "Synthesizes executive summary & recommendations",
    icon: FileSpreadsheet,
    iconColor: "text-amber-600 border-amber-200 bg-amber-50",
  },
];

const STATUS_BADGE = {
  idle: { label: "Standby", variant: "neutral" },
  running: { label: "Executing", variant: "cyan" },
  completed: { label: "Completed", variant: "emerald" },
  failed: { label: "Failed", variant: "rose" },
};

export const PipelineStages = ({ stageStatuses = {} }) => {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {PIPELINE_STAGES.map((stage, idx) => {
        const Icon = stage.icon;
        const status = stageStatuses[stage.key] || "idle";
        const badge = STATUS_BADGE[status] || STATUS_BADGE.idle;

        return (
          <div
            key={stage.key}
            className={`relative rounded-xl border p-3.5 transition-colors backdrop-blur-md shadow-xs ${
              status === "completed"
                ? "border-emerald-200 bg-emerald-50/60"
                : status === "running"
                ? "border-sky-300 bg-sky-50/70"
                : "border-slate-200/90 bg-white/90"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-slate-400">
                STAGE {idx + 1}
              </span>
              <Badge variant={badge.variant}>{badge.label}</Badge>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${stage.iconColor}`}
              >
                {status === "completed" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Icon className="h-3.5 w-3.5" />
                )}
              </div>
              <p className="text-xs font-semibold text-slate-900 truncate">
                {stage.label}
              </p>
            </div>
            <p className="mt-2 text-[11px] text-slate-500 leading-relaxed">
              {stage.description}
            </p>
          </div>
        );
      })}
    </div>
  );
};
