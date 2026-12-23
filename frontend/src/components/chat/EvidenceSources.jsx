import { useState } from "react";
import { ChevronDown, ChevronRight, FileText, Hash } from "lucide-react";

export const EvidenceSources = ({ sources = [], sessionDocuments = [] }) => {
  const [expandedIndex, setExpandedIndex] = useState(null);

  if (!sources || sources.length === 0) return null;

  const resolveDocName = (documentId) => {
    const match = sessionDocuments.find((d) => d._id === documentId);
    return match?.name || null;
  };

  return (
    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/80 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-wider text-sky-700">
          Retrieved Evidence ({sources.length} chunk{sources.length === 1 ? "" : "s"})
        </p>
        <span className="text-[10px] text-slate-500">
          Click a source to inspect chunk text
        </span>
      </div>

      <div className="space-y-1.5">
        {sources.map((src, idx) => {
          const isOpen = expandedIndex === idx;
          const docName = resolveDocName(src.documentId);
          return (
            <div
              key={`${src.documentId}-${src.chunkIndex}-${idx}`}
              className="rounded-md border border-slate-200 bg-white overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  )}
                  <span className="rounded bg-sky-50 border border-sky-200 px-1.5 py-0.5 font-mono text-[10px] text-sky-700 shrink-0">
                    Source {idx + 1}
                  </span>
                  <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate text-slate-800 font-medium">
                    {docName || `Doc ${src.documentId}`}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 shrink-0">
                  <Hash className="h-3 w-3 text-slate-400" />
                  Chunk {src.chunkIndex}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-slate-100 bg-slate-50/70 px-3 py-2.5 space-y-1.5">
                  <p className="font-mono text-[10px] text-slate-500">
                    Document ID: {src.documentId} · Chunk Index: {src.chunkIndex}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-700 whitespace-pre-wrap">
                    {src.text}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
