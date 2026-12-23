import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { AlertCircle, Bot, Check, Copy, User } from "lucide-react";
import { Badge } from "../ui/Badge";
import { EvidenceSources } from "./EvidenceSources";

export const ChatMessage = ({ message, sessionDocuments = [] }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="flex max-w-[85%] sm:max-w-2xl items-start gap-3">
          <div className="rounded-2xl rounded-tr-sm border border-indigo-200 bg-gradient-to-br from-sky-50 via-indigo-50 to-violet-50 px-4 py-3 text-sm text-slate-900 leading-relaxed whitespace-pre-wrap shadow-2xs">
            {message.content}
          </div>
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-violet-100 border border-indigo-200 text-indigo-700 mt-0.5">
            <User className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>
    );
  }

  if (message.isError) {
    return (
      <div className="flex justify-start">
        <div className="flex max-w-[90%] sm:max-w-2xl items-start gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-50 border border-rose-200 text-rose-600 mt-0.5">
            <AlertCircle className="h-3.5 w-3.5" />
          </div>
          <div className="rounded-2xl rounded-tl-sm border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 leading-relaxed">
            {message.content}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="flex w-full max-w-[95%] sm:max-w-3xl items-start gap-3">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white border border-slate-200 text-sky-600 shadow-2xs mt-0.5">
          <Bot className="h-3.5 w-3.5" />
        </div>
        <div className="flex-1 min-w-0 rounded-2xl rounded-tl-sm border border-slate-200/90 bg-white px-4 py-3.5 shadow-xs">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-900">DevDesk AI</span>
              <Badge variant={message.mode === "tools" ? "violet" : "cyan"}>
                {message.mode === "tools" ? "Tool Calling" : "Grounded RAG"}
              </Badge>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy response"
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" />
                  <span className="text-emerald-600">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="devdesk-prose">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>

          <EvidenceSources
            sources={message.sources}
            sessionDocuments={sessionDocuments}
          />
        </div>
      </div>
    </div>
  );
};
