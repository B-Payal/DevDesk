import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Play, ShieldCheck } from "lucide-react";
import { useWorkspace } from "../hooks/useWorkspace";
import { useToast } from "../hooks/useToast";
import {
  AUDIT_ENDPOINT_AVAILABLE,
  runWorkspaceAuditRequest,
} from "../services/auditService";
import { PipelineStages } from "../components/audit/PipelineStages";
import { AuditResultsView } from "../components/audit/AuditResultsView";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States";

const OBJECTIVE_PRESETS = [
  "Audit the workspace documentation for authentication security, consistency, missing procedures and documentation quality.",
  "Inspect API documentation for undocumented error responses, missing rate limits, and inconsistent endpoint schemas.",
  "Review deployment and operational runbooks for completeness, rollback steps, and secret-handling practices.",
];

export const AuditsPage = () => {
  const { activeWorkspace, loading, error, fetchWorkspaces } = useWorkspace();
  const { toast } = useToast();

  const [objective, setObjective] = useState("");
  const [running, setRunning] = useState(false);
  const [auditError, setAuditError] = useState("");
  const [auditResult, setAuditResult] = useState(null);

  if (loading && !activeWorkspace) {
    return <LoadingState label="Loading workspace..." />;
  }

  if (error && !activeWorkspace) {
    return <ErrorState message={error} onRetry={fetchWorkspaces} />;
  }

  if (!activeWorkspace) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="No workspace selected"
        description="Select or create a workspace before running engineering documentation audits."
        action={
          <Link to="/workspaces">
            <Button size="sm">Go to Workspaces</Button>
          </Link>
        }
      />
    );
  }

  const handleRunAudit = async (e) => {
    e.preventDefault();
    setAuditError("");
    if (!objective.trim()) {
      setAuditError("Please enter an audit objective.");
      return;
    }

    if (!AUDIT_ENDPOINT_AVAILABLE) {
      const msg =
        "No audit HTTP endpoint is exposed on the backend yet. Add an Express route calling `runWorkspaceAudit` to run this workflow from the UI.";
      setAuditError(msg);
      toast.warning("Backend endpoint pending", msg);
      return;
    }

    setRunning(true);
    try {
      const data = await runWorkspaceAuditRequest({
        workspaceId: activeWorkspace._id,
        objective: objective.trim(),
      });
      setAuditResult(data);
      toast.success("Audit completed", "Findings and report are ready.");
    } catch (err) {
      setAuditError(err.message || "Audit execution failed.");
      toast.error("Audit failed", err.message);
    } finally {
      setRunning(false);
    }
  };

  const stageStatuses = running
    ? {
        planner: "running",
        research: "idle",
        analyst: "idle",
        verification: "idle",
        report: "idle",
      }
    : auditResult
    ? {
        planner: "completed",
        research: "completed",
        analyst: "completed",
        verification: "completed",
        report: "completed",
      }
    : {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Engineering Audits
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Multi-agent documentation verification workflow for{" "}
            <span className="text-slate-900 font-medium">
              {activeWorkspace.name}
            </span>
            .
          </p>
        </div>
        <Badge variant="amber" className="w-fit font-mono">
          Backend HTTP route pending
        </Badge>
      </div>

      {!AUDIT_ENDPOINT_AVAILABLE && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
          <div className="space-y-1 leading-relaxed">
            <p className="font-medium text-amber-950">
              Backend audit orchestrator is implemented, but no HTTP route is mounted yet.
            </p>
            <p className="text-amber-800">
              This page mirrors the exact{" "}
              <code className="font-mono text-amber-950">AuditState</code>{" "}
              workflow in{" "}
              <code className="font-mono text-amber-950">
                src/orchestrators/audit.orchestrator.ts
              </code>
              . Once an authenticated route exposes{" "}
              <code className="font-mono text-amber-950">runWorkspaceAudit</code>,
              launching an audit here will populate the plan, verified findings, evidence, and markdown report.
            </p>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <h2 className="text-sm font-medium text-slate-900">
            Initiate Engineering Audit
          </h2>
          <p className="text-xs text-slate-500">
            Define an objective covering security, consistency, completeness, or documentation quality
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRunAudit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="audit-objective"
                className="block text-xs font-medium text-slate-700"
              >
                Audit objective
              </label>
              <textarea
                id="audit-objective"
                rows={3}
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="e.g. Audit the workspace documentation for authentication security, consistency, missing procedures and documentation quality."
                className="w-full rounded-lg bg-white border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-slate-500">
                Sample objectives
              </p>
              <div className="flex flex-wrap gap-2">
                {OBJECTIVE_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setObjective(preset)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-[11px] text-slate-600 hover:border-sky-300 hover:bg-sky-50/50 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    {preset.slice(0, 72)}...
                  </button>
                ))}
              </div>
            </div>

            {auditError && (
              <p role="alert" className="text-xs text-rose-600">
                {auditError}
              </p>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-slate-500">
                Target workspace:{" "}
                <span className="font-mono text-slate-700">
                  {activeWorkspace._id}
                </span>
              </p>
              <Button
                type="submit"
                size="sm"
                loading={running}
                disabled={!AUDIT_ENDPOINT_AVAILABLE || running}
                title={
                  !AUDIT_ENDPOINT_AVAILABLE
                    ? "Backend audit HTTP endpoint not mounted yet"
                    : "Run workspace audit"
                }
              >
                <Play className="h-3.5 w-3.5" />
                Run Audit
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-slate-800">
            Multi-Agent Execution Pipeline
          </h2>
          <span className="text-xs text-slate-500">
            Sequential per-task execution (extensible to parallel &amp; streaming)
          </span>
        </div>
        <PipelineStages stageStatuses={stageStatuses} />
      </div>

      {auditResult ? (
        <AuditResultsView auditState={auditResult} />
      ) : (
        <EmptyState
          icon={ShieldCheck}
          title="No audit results in this session"
          description="Audit plans, verified findings, supporting evidence chunks, and the generated markdown report will render here once the backend audit endpoint is connected."
        />
      )}
    </div>
  );
};
