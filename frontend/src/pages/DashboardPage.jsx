import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowRight,
  FileText,
  FolderPlus,
  MessageSquare,
  ShieldCheck,
  Upload,
  Users,
  Clock,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useWorkspace } from "../hooks/useWorkspace";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States";

export const DashboardPage = () => {
  const { user } = useAuth();
  const {
    workspaces,
    activeWorkspace,
    loading,
    error,
    fetchWorkspaces,
    activeSessionDocuments,
  } = useWorkspace();
  const { openCreateWorkspace } = useOutletContext() || {};

  if (loading && workspaces.length === 0) {
    return <LoadingState label="Loading workspace overview..." />;
  }

  if (error && workspaces.length === 0) {
    return <ErrorState message={error} onRetry={fetchWorkspaces} />;
  }

  if (!activeWorkspace) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Welcome{user?.name ? `, ${user.name}` : ""}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create your first workspace to start uploading technical docs and querying with AI.
          </p>
        </div>
        <EmptyState
          icon={FolderPlus}
          title="No workspaces found"
          description="Workspaces isolate your technical PDFs, vector embeddings, RAG queries, and engineering audits."
          action={
            <Button onClick={openCreateWorkspace}>
              <FolderPlus className="h-4 w-4" />
              Create workspace
            </Button>
          }
        />
      </div>
    );
  }

  const isOwner =
    activeWorkspace.owner === user?.id ||
    activeWorkspace.members?.some(
      (m) => (m.userId?._id || m.userId) === user?.id && m.role === "owner"
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              {activeWorkspace.name}
            </h1>
            <Badge variant={isOwner ? "cyan" : "neutral"}>
              {isOwner ? "Owner" : "Member"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back{user?.name ? `, ${user.name}` : ""}. Manage knowledge and run AI queries in this workspace.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link to="/documents">
            <Button variant="secondary" size="sm">
              <Upload className="h-3.5 w-3.5" />
              Upload PDF
            </Button>
          </Link>
          <Link to="/chat">
            <Button size="sm">
              <MessageSquare className="h-3.5 w-3.5" />
              Ask AI
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Workspace Members</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                {activeWorkspace.members?.length ?? 1}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Across {workspaces.length} total workspace{workspaces.length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 border border-sky-200 text-sky-600">
              <Users className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Uploaded Documents</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                {activeSessionDocuments.length > 0
                  ? activeSessionDocuments.length
                  : "—"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {activeSessionDocuments.length > 0
                  ? "Uploaded in current session"
                  : "List endpoint pending on backend"}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 border border-violet-200 text-violet-600">
              <FileText className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Engineering Audits</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                —
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Audit HTTP endpoint pending
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 border border-amber-200 text-amber-600">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          to="/documents"
          className="group rounded-xl border border-slate-200/90 bg-white/90 backdrop-blur-md p-4 shadow-xs transition-all hover:border-sky-300 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600 border border-sky-200">
              <Upload className="h-4 w-4" />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-sky-600 transition-colors" />
          </div>
          <h2 className="mt-3 text-sm font-medium text-slate-900">
            Upload Document
          </h2>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Ingest technical PDFs for chunking and Gemini vector indexing.
          </p>
        </Link>

        <Link
          to="/chat"
          className="group rounded-xl border border-slate-200/90 bg-white/90 backdrop-blur-md p-4 shadow-xs transition-all hover:border-violet-300 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600 border border-violet-200">
              <MessageSquare className="h-4 w-4" />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-violet-600 transition-colors" />
          </div>
          <h2 className="mt-3 text-sm font-medium text-slate-900">Ask AI</h2>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Query workspace docs using grounded RAG citations or tool calling.
          </p>
        </Link>

        <Link
          to="/audits"
          className="group rounded-xl border border-slate-200/90 bg-white/90 backdrop-blur-md p-4 shadow-xs transition-all hover:border-amber-300 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 border border-amber-200">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-amber-600 transition-colors" />
          </div>
          <h2 className="mt-3 text-sm font-medium text-slate-900">Run Audit</h2>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Inspect the multi-agent audit workflow for security &amp; quality gaps.
          </p>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium text-slate-900">
                Recent Documents
              </h2>
              <p className="text-xs text-slate-500">
                Session uploads in {activeWorkspace.name}
              </p>
            </div>
            <Link
              to="/documents"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-500"
            >
              Open Documents
            </Link>
          </CardHeader>
          <CardContent>
            {activeSessionDocuments.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No documents recorded in this session"
                description="Upload a PDF to index it into this workspace. Server-side document history will appear once GET /api/documents/:workspaceId is added."
                action={
                  <Link to="/documents">
                    <Button size="sm" variant="secondary">
                      <Upload className="h-3.5 w-3.5" />
                      Upload PDF
                    </Button>
                  </Link>
                }
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {activeSessionDocuments.slice(0, 5).map((doc) => (
                  <li
                    key={doc._id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="h-4 w-4 text-sky-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-slate-900">
                          {doc.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {doc.totalPages ?? 0} pages · {doc.totalChunks ?? 0} chunks
                        </p>
                      </div>
                    </div>
                    <Badge variant="emerald">{doc.status || "processed"}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium text-slate-900">
                Recent Audit Activity
              </h2>
              <p className="text-xs text-slate-500">
                Multi-agent documentation verification
              </p>
            </div>
            <Link
              to="/audits"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-500"
            >
              Open Audits
            </Link>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={Clock}
              title="Audit history unavailable"
              description="The backend audit orchestrator is not yet exposed via an HTTP API or persisted in MongoDB. Once connected, recent audit runs will appear here."
              action={
                <Link to="/audits">
                  <Button size="sm" variant="secondary">
                    View Audit Workspace
                  </Button>
                </Link>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
