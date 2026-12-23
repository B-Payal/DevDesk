import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  ShieldCheck,
  Settings,
  FolderKanban,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  X,
} from "lucide-react";
import { LogoMark } from "./LogoMark";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";
import { useAuth } from "../../hooks/useAuth";
import { ConfirmDialog } from "../ui/ConfirmDialog";

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/workspaces", label: "Workspaces", icon: FolderKanban },
  { to: "/documents", label: "Documents", icon: FileText },
  { to: "/chat", label: "AI Chat", icon: MessageSquare },
  { to: "/audits", label: "Engineering Audits", icon: ShieldCheck },
  { to: "/settings", label: "Settings", icon: Settings },
];

export const Sidebar = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenCreateWorkspace,
}) => {
  const { user, logout } = useAuth();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "DD";

  const renderContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col bg-white/85 backdrop-blur-md border-r border-slate-200/90">
        <div
          className={`flex h-14 items-center border-b border-slate-100 px-3 ${
            isCollapsed ? "justify-center" : "justify-between"
          }`}
        >
          <LogoMark collapsed={isCollapsed} />
          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            !isCollapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        <div className="p-3 border-b border-slate-100">
          <WorkspaceSwitcher
            collapsed={isCollapsed}
            onOpenCreateModal={() => {
              if (isMobile) onCloseMobile();
              onOpenCreateWorkspace();
            }}
            onAfterSelect={() => {
              if (isMobile) onCloseMobile();
            }}
          />
          {isCollapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="mt-2 flex h-8 w-8 mx-auto items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto p-2.5 space-y-1" aria-label="Main navigation">
          {!isCollapsed && (
            <p className="px-2.5 pb-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Workspace
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => {
                  if (isMobile) onCloseMobile();
                }}
                title={isCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-150 ${
                    isCollapsed ? "justify-center" : ""
                  } ${
                    isActive
                      ? "bg-gradient-to-r from-sky-50 via-indigo-50 to-violet-50 text-indigo-700 border border-indigo-200/80 shadow-2xs"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 border border-transparent"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3">
          {isCollapsed ? (
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              title="Sign out"
              aria-label="Sign out"
              className="flex h-9 w-9 mx-auto items-center justify-center rounded-lg bg-gradient-to-br from-sky-50 to-violet-50 border border-indigo-200 text-xs font-semibold text-indigo-700 hover:border-rose-300 hover:text-rose-700 transition-colors cursor-pointer"
            >
              {initials}
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50/90 border border-slate-200/80 px-2.5 py-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-violet-100 border border-indigo-200 text-[11px] font-semibold text-indigo-700">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-900">
                    {user?.name || "Authenticated User"}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {user?.email || "Session active"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                aria-label="Sign out"
                title="Sign out"
                className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden md:block shrink-0 transition-[width] duration-200 ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            {renderContent(true)}
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
        }}
        title="Sign out of DevDesk"
        description="Your current session token will be cleared from this browser. Any unsaved AI chat messages in this session will be lost."
        confirmLabel="Sign out"
        variant="danger"
      />
    </>
  );
};
