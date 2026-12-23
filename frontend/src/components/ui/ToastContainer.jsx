import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { useToast } from "../../hooks/useToast";

const STYLES = {
  success: {
    border: "border-emerald-200",
    icon: CheckCircle2,
    iconColor: "text-emerald-600",
  },
  error: {
    border: "border-rose-200",
    icon: AlertCircle,
    iconColor: "text-rose-600",
  },
  warning: {
    border: "border-amber-200",
    icon: AlertTriangle,
    iconColor: "text-amber-600",
  },
  info: {
    border: "border-sky-200",
    icon: Info,
    iconColor: "text-sky-600",
  },
};

export const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const cfg = STYLES[t.variant] || STYLES.info;
        const Icon = cfg.icon;
        return (
          <div
            key={t.id}
            className={`flex items-start gap-3 rounded-xl bg-white/95 backdrop-blur-md border ${cfg.border} p-3.5 shadow-lg`}
          >
            <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${cfg.iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-900">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                  {t.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
