import { useEffect, useRef, useState } from "react";
import { Check, ChevronsUpDown, Layers, Plus } from "lucide-react";
import { useWorkspace } from "../../hooks/useWorkspace";

export const WorkspaceSwitcher = ({
  collapsed = false,
  onOpenCreateModal,
  onAfterSelect,
}) => {
  const { workspaces, activeWorkspace, selectWorkspace, loading } =
    useWorkspace();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => onOpenCreateModal?.()}
        title={activeWorkspace?.name || "Workspaces"}
        aria-label="Workspace selector"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-indigo-600 hover:bg-slate-100 transition-colors mx-auto cursor-pointer"
      >
        <Layers className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-2 text-left transition-colors hover:border-indigo-300 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 cursor-pointer"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-sky-100 to-violet-100 border border-indigo-200 text-[11px] font-semibold text-indigo-700">
            {activeWorkspace?.name?.charAt(0)?.toUpperCase() || "W"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-900">
              {loading
                ? "Loading..."
                : activeWorkspace?.name || "No workspace"}
            </p>
            <p className="truncate text-[10px] text-slate-500">
              {workspaces.length} workspace{workspaces.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>
        <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full z-40 mt-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          <p className="px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Workspaces
          </p>
          <div className="max-h-52 overflow-y-auto space-y-0.5">
            {workspaces.length === 0 ? (
              <p className="px-2 py-2 text-xs text-slate-500">
                No workspaces yet
              </p>
            ) : (
              workspaces.map((ws) => {
                const isSelected = ws._id === activeWorkspace?._id;
                return (
                  <button
                    key={ws._id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      selectWorkspace(ws._id);
                      setOpen(false);
                      onAfterSelect?.(ws);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-indigo-50 text-indigo-700 font-medium"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="truncate">{ws.name}</span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    )}
                  </button>
                );
              })
            )}
          </div>
          <div className="mt-1.5 border-t border-slate-100 pt-1.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenCreateModal?.();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Create workspace
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
