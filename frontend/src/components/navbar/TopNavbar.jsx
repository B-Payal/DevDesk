import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Settings,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useWorkspace } from "../../hooks/useWorkspace";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";

const ROUTE_META = {
  "/": { title: "Overview", action: { label: "Upload PDF", to: "/documents", icon: Upload } },
  "/workspaces": { title: "Workspaces", action: { label: "New Workspace", modal: true, icon: Plus } },
  "/documents": { title: "Documents", action: { label: "Ask AI", to: "/chat", icon: MessageSquare } },
  "/chat": { title: "AI Chat", action: { label: "Upload PDF", to: "/documents", icon: Upload } },
  "/audits": { title: "Engineering Audits", action: { label: "AI Chat", to: "/chat", icon: MessageSquare } },
  "/settings": { title: "Settings", action: { label: "Audits", to: "/audits", icon: ShieldCheck } },
};

export const TopNavbar = ({ onOpenMobileMenu, onOpenCreateWorkspace }) => {
  const { user, logout } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const isWorkspaceDetail = location.pathname.startsWith("/workspaces/");
  const meta = isWorkspaceDetail
    ? { title: "Workspace Details", parent: { label: "Workspaces", to: "/workspaces" } }
    : ROUTE_META[location.pathname] || { title: "DevDesk" };

  const ActionIcon = meta.action?.icon;

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "DD";

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/80 px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="md:hidden rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
          {activeWorkspace ? (
            <Link
              to="/workspaces"
              className="hidden sm:inline-flex items-center gap-1.5 truncate max-w-[180px] text-slate-500 hover:text-slate-900 transition-colors"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500 shrink-0" />
              <span className="truncate">{activeWorkspace.name}</span>
            </Link>
          ) : (
            <span className="hidden sm:inline text-slate-400">DevDesk</span>
          )}
          <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-slate-300 shrink-0" />
          {meta.parent && (
            <>
              <Link
                to={meta.parent.to}
                className="text-slate-500 hover:text-slate-900 transition-colors truncate"
              >
                {meta.parent.label}
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
            </>
          )}
          <span className="font-medium text-slate-900 truncate">{meta.title}</span>
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        {activeWorkspace && (
          <Badge variant="neutral" className="hidden lg:inline-flex font-mono">
            {activeWorkspace.members?.length || 1} member
            {(activeWorkspace.members?.length || 1) === 1 ? "" : "s"}
          </Badge>
        )}

        {meta.action && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              if (meta.action.modal) {
                onOpenCreateWorkspace();
              } else if (meta.action.to) {
                navigate(meta.action.to);
              }
            }}
            className="hidden sm:inline-flex"
          >
            {ActionIcon && <ActionIcon className="h-3.5 w-3.5" />}
            {meta.action.label}
          </Button>
        )}

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="User menu"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-violet-100 border border-indigo-200 text-xs font-semibold text-indigo-700 hover:border-indigo-300 transition-colors cursor-pointer"
          >
            {initials}
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
              <div className="px-2.5 py-2 border-b border-slate-100">
                <p className="truncate text-xs font-medium text-slate-900">
                  {user?.name || "User"}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {user?.email || ""}
                </p>
              </div>
              <div className="py-1 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/settings");
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Settings className="h-3.5 w-3.5 text-slate-400" />
                  Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
