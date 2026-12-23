import { useState } from "react";
import { Link } from "react-router-dom";
import { Info, LogOut, Mail, Shield, User, UserPlus } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useWorkspace } from "../hooks/useWorkspace";
import { extractApiError } from "../services/apiClient";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";

export const SettingsPage = () => {
  const { user, logout } = useAuth();
  const { activeWorkspace, inviteMember } = useWorkspace();

  const [email, setEmail] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [inviting, setInviting] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const isOwner =
    activeWorkspace &&
    (activeWorkspace.owner === user?.id ||
      activeWorkspace.members?.some(
        (m) => (m.userId?._id || m.userId) === user?.id && m.role === "owner"
      ));

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!activeWorkspace) return;
    setInviteError("");
    const trimmed = email.trim();
    if (!trimmed) {
      setInviteError("Email is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setInviteError("Enter a valid email address.");
      return;
    }

    setInviting(true);
    try {
      await inviteMember(activeWorkspace._id, { email: trimmed });
      setEmail("");
    } catch (err) {
      setInviteError(extractApiError(err, "Failed to add workspace member."));
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Account session details and workspace membership controls supported by the API.
        </p>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-sky-600" />
            <h2 className="text-sm font-medium text-slate-900">
              Account &amp; Session
            </h2>
          </div>
          <Badge variant="emerald">Authenticated</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">Name</p>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {user?.name || "—"}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">Email</p>
              <p className="mt-1 text-sm font-medium text-slate-900 truncate">
                {user?.email || "—"}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">User ID</p>
              <p className="mt-1 font-mono text-xs text-slate-700 truncate">
                {user?.id || "—"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              JWT tokens expire after 24 hours per backend auth configuration.
            </p>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmLogout(true)}
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-violet-600" />
            <h2 className="text-sm font-medium text-slate-900">
              Active Workspace Access
            </h2>
          </div>
          {activeWorkspace && (
            <Link
              to={`/workspaces/${activeWorkspace._id}`}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-500"
            >
              View workspace details
            </Link>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {!activeWorkspace ? (
            <p className="text-xs text-slate-500">
              No active workspace selected.{" "}
              <Link to="/workspaces" className="text-indigo-600 underline">
                Manage workspaces
              </Link>
              .
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {activeWorkspace.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                    {activeWorkspace._id}
                  </p>
                </div>
                <Badge variant={isOwner ? "cyan" : "neutral"}>
                  Role: {isOwner ? "Owner" : "Member"}
                </Badge>
              </div>

              {isOwner ? (
                <form onSubmit={handleInvite} className="space-y-3" noValidate>
                  <Input
                    label="Invite member to active workspace"
                    type="email"
                    placeholder="teammate@company.com"
                    icon={Mail}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={inviteError}
                  />
                  <Button type="submit" size="sm" loading={inviting}>
                    <UserPlus className="h-3.5 w-3.5" />
                    Add member
                  </Button>
                </form>
              ) : (
                <p className="text-xs text-slate-500">
                  Only the workspace owner can invite new members.
                </p>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-xs text-slate-600">
        <Info className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
        <p className="leading-relaxed">
          Profile editing, password updates, workspace renaming, and workspace deletion are intentionally omitted because the backend does not expose endpoints for those operations yet.
        </p>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
        }}
        title="Sign out of DevDesk"
        description="You will need to sign in again with your email and password."
        confirmLabel="Sign out"
        variant="danger"
      />
    </div>
  );
};
