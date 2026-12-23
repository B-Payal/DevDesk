import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Mail,
  UserPlus,
  Users,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useWorkspace } from "../hooks/useWorkspace";
import { extractApiError } from "../services/apiClient";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States";

export const WorkspaceDetailPage = () => {
  const { workspaceId } = useParams();
  const { user } = useAuth();
  const {
    workspaces,
    activeWorkspace,
    selectWorkspace,
    inviteMember,
    loading,
    error,
    fetchWorkspaces,
  } = useWorkspace();

  const [email, setEmail] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [inviting, setInviting] = useState(false);

  if (loading && workspaces.length === 0) {
    return <LoadingState label="Loading workspace details..." />;
  }

  if (error && workspaces.length === 0) {
    return <ErrorState message={error} onRetry={fetchWorkspaces} />;
  }

  const workspace = workspaces.find((ws) => ws._id === workspaceId);

  if (!workspace) {
    return (
      <EmptyState
        icon={Users}
        title="Workspace not found"
        description="You may not have access to this workspace, or it does not exist."
        action={
          <Link to="/workspaces">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Workspaces
            </Button>
          </Link>
        }
      />
    );
  }

  const isActive = activeWorkspace?._id === workspace._id;
  const isOwner =
    workspace.owner === user?.id ||
    workspace.members?.some(
      (m) => (m.userId?._id || m.userId) === user?.id && m.role === "owner"
    );

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteError("");
    const trimmed = email.trim();
    if (!trimmed) {
      setInviteError("User email is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setInviteError("Enter a valid email address.");
      return;
    }

    setInviting(true);
    try {
      await inviteMember(workspace._id, { email: trimmed });
      setEmail("");
    } catch (err) {
      setInviteError(extractApiError(err, "Failed to add member"));
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/workspaces"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All workspaces
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              {workspace.name}
            </h1>
            {isActive && <Badge variant="cyan">Active</Badge>}
            <Badge variant={isOwner ? "emerald" : "neutral"}>
              {isOwner ? "Owner" : "Member"}
            </Badge>
          </div>
          <p className="mt-1 font-mono text-xs text-slate-500">
            ID: {workspace._id}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!isActive ? (
            <Button
              size="sm"
              onClick={() => selectWorkspace(workspace._id)}
            >
              Switch to workspace
            </Button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Active workspace
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium text-slate-900">Members</h2>
              <p className="text-xs text-slate-500">
                Users with access to documents and AI workflows in this workspace
              </p>
            </div>
            <Badge variant="neutral">
              {workspace.members?.length ?? 0} total
            </Badge>
          </CardHeader>
          <CardContent>
            {!workspace.members || workspace.members.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No members listed"
                description="Members assigned to this workspace will appear here."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {workspace.members.map((member) => {
                  const memberUser = member.userId;
                  const displayName =
                    typeof memberUser === "object"
                      ? memberUser?.name
                      : "Workspace User";
                  const displayEmail =
                    typeof memberUser === "object" ? memberUser?.email : memberUser;
                  const memberId =
                    typeof memberUser === "object" ? memberUser?._id : memberUser;

                  return (
                    <li
                      key={member._id || memberId}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-violet-100 border border-indigo-200 text-xs font-semibold text-indigo-700">
                          {(displayName || "U").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {displayName || "Unknown"}
                            {memberId === user?.id && (
                              <span className="ml-1.5 text-[11px] text-slate-400">
                                (you)
                              </span>
                            )}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {displayEmail}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={member.role === "owner" ? "cyan" : "neutral"}
                      >
                        {member.role}
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-medium text-slate-900">Add member</h2>
            <p className="text-xs text-slate-500">
              Invite an existing DevDesk user by email
            </p>
          </CardHeader>
          <CardContent>
            {isOwner ? (
              <form onSubmit={handleInvite} className="space-y-4" noValidate>
                <Input
                  label="User email"
                  type="email"
                  placeholder="colleague@company.com"
                  icon={Mail}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={inviteError}
                  hint="The user must already have a registered DevDesk account."
                />
                <Button
                  type="submit"
                  size="sm"
                  className="w-full"
                  loading={inviting}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Add to workspace
                </Button>
              </form>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed">
                Only the workspace owner can add new members to this workspace.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
