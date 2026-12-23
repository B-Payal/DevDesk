export const LogoMark = ({ collapsed = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-100 via-violet-100 to-amber-100 border border-indigo-200 text-indigo-600 shadow-xs">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 6l8-4 8 4-8 4-8-4z" />
        <path d="M4 12l8 4 8-4" />
        <path d="M4 18l8 4 8-4" />
      </svg>
    </div>
    {!collapsed && (
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="text-sm font-semibold tracking-tight text-slate-900">
          DevDesk
        </span>
        <span className="rounded bg-gradient-to-r from-sky-50 to-violet-50 px-1.5 py-0.5 text-[10px] font-mono font-medium text-indigo-700 border border-indigo-200/80">
          AI
        </span>
      </div>
    )}
  </div>
);
