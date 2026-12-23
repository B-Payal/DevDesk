import { useEffect } from "react";
import { FileText, X } from "lucide-react";
import { Badge } from "../ui/Badge";

export const DocumentDetailDrawer = ({ document, onClose }) => {
  useEffect(() => {
    if (!document) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [document, onClose]);

  if (!document) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-drawer-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="h-[2px] w-full shrink-0 aurora-top-line" />
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 border border-sky-200 text-sky-600">
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="doc-drawer-title"
                className="truncate text-sm font-semibold text-slate-900"
              >
                {document.name}
              </h2>
              <p className="mt-0.5 font-mono text-[11px] text-slate-500 truncate">
                {document._id}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close document details"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">Status</p>
              <div className="mt-1">
                <Badge variant="emerald">{document.status || "processed"}</Badge>
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">Pages</p>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {document.totalPages ?? 0}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">Chunks</p>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {document.totalChunks ?? "—"}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] text-slate-500">Uploaded</p>
              <p className="mt-1 text-xs font-medium text-slate-800">
                {document.createdAt
                  ? new Date(document.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Just now"}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Extracted Document Text
              </h3>
              <span className="text-[11px] font-mono text-slate-500">
                {document.extractedData?.length?.toLocaleString() || 0} chars
              </span>
            </div>
            <div className="max-h-[55vh] overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-700 whitespace-pre-wrap">
              {document.extractedData || "No extracted text returned."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
