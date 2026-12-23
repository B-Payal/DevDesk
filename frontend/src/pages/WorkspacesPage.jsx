import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  FolderKanban,
  Plus,
  Search,
  Users,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useWorkspace } from "../hooks/useWorkspace";
import { Button } from "../components/ui/Button";
import { Card, CardContent } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States";

export const WorkspacesPage = () => {
  const { user } = useAuth();
  const {
    workspaces,
    activeWorkspace,
    selectWorkspace,
    loading,
    error,
    fetchWorkspaces,
  } = useWorkspace();
  const { openCreateWorkspace } = useOutletContext() || {};
  const [search, setSearch] = useState("");

  const filtered = workspaces.filter((ws) =>
    ws.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Workspaces
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Switch between engineering knowledge bases or create a new workspace.
          </p>
        </div>
        <Button onClick={openCreateWorkspace} size="sm">
          <Plus className="h-4 w-4" />
          New workspace
        </Button>
      </div>

      {workspaces.length > 0 && (
        <div className="relative max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter workspaces..."
            aria-label="Filter workspaces"
            className="w-full rounded-lg bg-white border border-slate-200 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
          />
        </div>
      )}

      {loading && workspaces.length === 0 ? (
        <LoadingState label="Loading your workspaces..." />
      ) : error && workspaces.length === 0 ? (
        <ErrorState message={error} onRetry={fetchWorkspaces} />
      ) : workspaces.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No workspaces yet"
          description="Create your first workspace to start organizing technical documentation and AI workflows."
          action={
            <Button onClick={openCreateWorkspace} size="sm">
              <Plus className="h-4 w-4" />
              Create workspace
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching workspaces"
          description={`No workspaces match "${search}".`}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ws) => {
            const isActive = ws._id === activeWorkspace?._id;
            const isOwner =
              ws.owner === user?.id ||
              ws.members?.some(
                (m) => (m.userId?._id || m.userId) === user?.id && m.role === "owner"
              );
            const createdLabel = ws.createdAt
              ? new Date(ws.createdAt).toLocaleDateString()
              : "—";

            return (
              <Card
                key={ws._id}
                className={`flex flex-col justify-between transition-all ${
                  isActive
                    ? "border-indigo-300 bg-gradient-to-br from-white via-sky-50/35 to-violet-50/35 shadow-sm"
                    : "hover:border-slate-300"
                }`}
              >
                <CardContent className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold text-slate-900">
                        {ws.name}
                      </h2>
                      <p className="mt-1 font-mono text-[11px] text-slate-400 truncate">
                        {ws._id}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isActive && <Badge variant="cyan">Active</Badge>}
                      <Badge variant={isOwner ? "emerald" : "neutral"}>
                        {isOwner ? "Owner" : "Member"}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {ws.members?.length ?? 1} member
                      {(ws.members?.length ?? 1) === 1 ? "" : "s"}
                    </span>
                    <span>Created {createdLabel}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {isActive ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Selected
                      </span>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => selectWorkspace(ws._id)}
                      >
                        Switch
                      </Button>
                    )}

                    <Link
                      to={`/workspaces/${ws._id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-600 transition-colors"
                    >
                      Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
