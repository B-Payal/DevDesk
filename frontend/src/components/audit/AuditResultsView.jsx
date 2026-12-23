import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy, FileText, Hash, ShieldCheck } from "lucide-react";
import { Badge } from "../ui/Badge";
import { Card, CardContent } from "../ui/Card";
import { EmptyState } from "../ui/States";

const SEVERITY_BADGE = {
  high: "rose",
  medium: "amber",
  low: "neutral",
};

const CATEGORY_BADGE = {
  security: "rose",
  consistency: "amber",
  completeness: "cyan",
  quality: "emerald",
};

export const AuditResultsView = ({ auditState }) => {
  const [activeTab, setActiveTab] = useState("report");
  const [copied, setCopied] = useState(false);

  if (!auditState) return null;

  const {
    plan = [],
    researchResults = [],
    findings = [],
    verifiedFindings = [],
    report = "",
  } = auditState;

  const handleCopyReport = async () => {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div>
            <span className="text-slate-500">Audit ID: </span>
            <span className="font-mono text-slate-800">{auditState.auditId}</span>
          </div>
          <div>
            <span className="text-slate-500">Tasks: </span>
            <span className="font-medium text-slate-900">{plan.length}</span>
          </div>
          <div>
            <span className="text-slate-500">Proposed: </span>
            <span className="font-medium text-slate-900">{findings.length}</span>
          </div>
          <div>
            <span className="text-slate-500">Verified: </span>
            <span className="font-medium text-emerald-700">
              {verifiedFindings.length}
            </span>
          </div>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5">
          {[
            { id: "report", label: "Report" },
            { id: "findings", label: `Findings (${verifiedFindings.length})` },
            { id: "plan", label: `Plan & Research (${plan.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-indigo-600 to-sky-500 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "report" && (
        <Card>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-medium text-slate-900">
                Generated Audit Report
              </h2>
              {report && (
                <button
                  type="button"
                  onClick={handleCopyReport}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Markdown
                    </>
                  )}
                </button>
              )}
            </div>
            {report ? (
              <div className="devdesk-prose">
                <ReactMarkdown>{report}</ReactMarkdown>
              </div>
            ) : (
              <EmptyState
                icon={FileText}
                title="No report generated"
                description="The report agent did not return markdown output."
              />
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === "findings" && (
        <div className="space-y-3">
          {verifiedFindings.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No verified findings"
              description="No findings passed the Verification Agent stage for this audit."
            />
          ) : (
            verifiedFindings.map((finding) => (
              <Card key={finding.id}>
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        {finding.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {finding.description}
                      </p>
                    </div>
                    <Badge
                      variant={SEVERITY_BADGE[finding.severity] || "neutral"}
                      className="uppercase shrink-0"
                    >
                      {finding.severity}
                    </Badge>
                  </div>

                  {finding.evidence?.length > 0 && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-sky-700">
                        Supporting Evidence ({finding.evidence.length})
                      </p>
                      {finding.evidence.map((ev, idx) => (
                        <div
                          key={`${ev.documentId}-${ev.chunkIndex}-${idx}`}
                          className="rounded border border-slate-200 bg-white p-2.5 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between font-mono text-[10px] text-slate-500">
                            <span>Doc: {ev.documentId}</span>
                            <span className="inline-flex items-center gap-1">
                              <Hash className="h-3 w-3" />
                              Chunk {ev.chunkIndex}
                            </span>
                          </div>
                          <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {ev.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {activeTab === "plan" && (
        <div className="space-y-3">
          {plan.map((task) => {
            const research = researchResults.find((r) => r.taskId === task.id);
            return (
              <Card key={task.id}>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-500">
                      Task {task.id}
                    </span>
                    <Badge variant={CATEGORY_BADGE[task.category] || "neutral"}>
                      {task.category}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-slate-900">
                    {task.question}
                  </p>
                  <p className="text-xs text-slate-500">
                    Retrieved chunks: {research?.evidence?.length ?? 0}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
