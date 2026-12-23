import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bot,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Trash2,
  Wrench,
} from "lucide-react";
import { useWorkspace } from "../hooks/useWorkspace";
import { useToast } from "../hooks/useToast";
import { askRag, askWithTools } from "../services/aiService";
import { extractApiError } from "../services/apiClient";
import { ChatMessage } from "../components/chat/ChatMessage";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States";

const STARTER_PROMPTS = [
  "Summarize the authentication and token handling flow documented in this workspace.",
  "What API rate limits, retries, or error-handling policies are specified?",
  "Are there any security requirements or deployment prerequisites mentioned?",
];

export const ChatPage = () => {
  const {
    activeWorkspace,
    loading: wsLoading,
    error: wsError,
    fetchWorkspaces,
    activeSessionDocuments,
  } = useWorkspace();
  const { toast } = useToast();

  const [messagesByWorkspace, setMessagesByWorkspace] = useState({});
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("rag");
  const [topK, setTopK] = useState(5);
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);
  const workspaceId = activeWorkspace?._id;
  const messages = workspaceId ? messagesByWorkspace[workspaceId] || [] : [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  if (wsLoading && !activeWorkspace) {
    return <LoadingState label="Loading workspace..." />;
  }

  if (wsError && !activeWorkspace) {
    return <ErrorState message={wsError} onRetry={fetchWorkspaces} />;
  }

  if (!activeWorkspace) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No workspace selected"
        description="Select or create a workspace with uploaded PDFs before asking AI questions."
        action={
          <Link to="/workspaces">
            <Button size="sm">Go to Workspaces</Button>
          </Link>
        }
      />
    );
  }

  const appendMessage = (wsId, msg) => {
    setMessagesByWorkspace((prev) => ({
      ...prev,
      [wsId]: [...(prev[wsId] || []), msg],
    }));
  };

  const handleSend = async (customQuery) => {
    const queryText = (typeof customQuery === "string" ? customQuery : input).trim();
    if (!queryText || sending) return;

    const targetWsId = activeWorkspace._id;
    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      content: queryText,
    };

    appendMessage(targetWsId, userMsg);
    if (typeof customQuery !== "string") {
      setInput("");
    }
    setSending(true);

    try {
      if (mode === "rag") {
        const res = await askRag({
          workspaceId: targetWsId,
          query: queryText,
          topK: Number(topK),
        });
        appendMessage(targetWsId, {
          id: `ai-${Date.now()}`,
          role: "assistant",
          mode: "rag",
          content: res?.data?.answer || "No answer returned.",
          sources: res?.data?.sources || [],
        });
      } else {
        const res = await askWithTools({
          workspaceId: targetWsId,
          query: queryText,
        });
        appendMessage(targetWsId, {
          id: `ai-${Date.now()}`,
          role: "assistant",
          mode: "tools",
          content: res?.data?.answer || "No answer returned.",
          sources: [],
        });
      }
    } catch (err) {
      const msg = extractApiError(err, "Failed to get AI response.");
      toast.error("Query failed", msg);
      appendMessage(targetWsId, {
        id: `err-${Date.now()}`,
        role: "assistant",
        isError: true,
        content: msg,
      });
    } finally {
      setSending(false);
    }
  };

  const handleClearSession = () => {
    setMessagesByWorkspace((prev) => ({
      ...prev,
      [activeWorkspace._id]: [],
    }));
  };

  return (
    <div className="flex h-[calc(100vh-7.5rem)] flex-col rounded-xl border border-slate-200/90 bg-white/80 backdrop-blur-md shadow-xs overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-white/95 px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-100 to-violet-100 border border-indigo-200 text-indigo-600">
            <Bot className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-slate-900 truncate">
                Workspace AI Assistant
              </h1>
              <Badge variant="neutral" className="hidden sm:inline-flex">
                Session only
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500 truncate">
              Grounded in documents from {activeWorkspace.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div
            role="group"
            aria-label="Query mode"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5"
          >
            <button
              type="button"
              onClick={() => setMode("rag")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                mode === "rag"
                  ? "bg-gradient-to-r from-indigo-600 to-sky-500 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Sparkles className="h-3 w-3" />
              RAG + Citations
            </button>
            <button
              type="button"
              onClick={() => setMode("tools")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                mode === "tools"
                  ? "bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Wrench className="h-3 w-3" />
              Tool Agent
            </button>
          </div>

          {mode === "rag" && (
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600">
              <span>Top-K</span>
              <select
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
                aria-label="Number of retrieved chunks"
                className="bg-transparent text-slate-900 font-medium focus:outline-none cursor-pointer"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          )}

          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearSession}
              disabled={sending}
              title="Clear session messages"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-slate-50/50 px-4 py-5 sm:px-6 space-y-5">
        {messages.length === 0 ? (
          <div className="mx-auto flex max-w-xl flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-100 via-violet-100 to-amber-100 border border-indigo-200 text-indigo-600 shadow-xs">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Ask questions about {activeWorkspace.name}
            </h2>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed max-w-md">
              {mode === "rag"
                ? "RAG mode retrieves the top matching document chunks and cites each source chunk alongside the answer."
                : "Tool-calling mode lets the assistant invoke searchDocuments autonomously before answering."}
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              Conversation messages are kept in this session only.
            </p>

            <div className="mt-6 w-full space-y-2 text-left">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Try asking
              </p>
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-left text-xs text-slate-700 hover:border-sky-300 hover:bg-sky-50/40 transition-colors shadow-2xs cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              sessionDocuments={activeSessionDocuments}
            />
          ))
        )}

        {sending && (
          <div className="flex justify-start" role="status" aria-live="polite">
            <div className="flex items-center gap-2.5 rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-xs">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
              <span>
                {mode === "rag"
                  ? "Retrieving workspace chunks and generating answer..."
                  : "Running tool-calling search and synthesizing answer..."}
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="border-t border-slate-100 bg-white p-3 sm:p-4"
      >
        <div className="flex items-end gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 focus-within:bg-white focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20">
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={`Ask about documentation in ${activeWorkspace.name}...`}
            aria-label="Ask a question about workspace documents"
            disabled={sending}
            className="max-h-36 min-h-[36px] flex-1 resize-none bg-transparent py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
          />
          <Button
            type="submit"
            size="sm"
            disabled={!input.trim() || sending}
            loading={sending}
            aria-label="Send message"
          >
            {!sending && <Send className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">Send</span>
          </Button>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-400">
          Press <kbd className="rounded bg-slate-100 border border-slate-200 px-1 py-0.5 font-mono text-[10px] text-slate-600">Enter</kbd> to send, <kbd className="rounded bg-slate-100 border border-slate-200 px-1 py-0.5 font-mono text-[10px] text-slate-600">Shift + Enter</kbd> for new line.
        </p>
      </form>
    </div>
  );
};
