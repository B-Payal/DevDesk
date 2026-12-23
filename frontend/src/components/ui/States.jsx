import { AlertTriangle, Inbox, Loader2, RefreshCw } from "lucide-react";
import { Button } from "./Button";

export const LoadingState = ({ label = "Loading...", className = "" }) => (
  <div
    className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}
    role="status"
    aria-live="polite"
  >
    <Loader2 className="h-6 w-6 animate-spin text-indigo-600 mb-3" />
    <p className="text-sm text-slate-500">{label}</p>
  </div>
);

export const EmptyState = ({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className = "",
}) => (
  <div
    className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/80 py-10 px-6 text-center ${className}`}
  >
    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-slate-200 text-indigo-600 shadow-xs">
      <Icon className="h-5 w-5" />
    </div>
    <h3 className="text-sm font-medium text-slate-900">{title}</h3>
    {description && (
      <p className="mt-1 max-w-md text-xs text-slate-500 leading-relaxed">
        {description}
      </p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const ErrorState = ({
  title = "Unable to load data",
  message,
  onRetry,
  className = "",
}) => (
  <div
    className={`flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 py-10 px-6 text-center ${className}`}
    role="alert"
  >
    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 border border-rose-200 text-rose-600">
      <AlertTriangle className="h-5 w-5" />
    </div>
    <h3 className="text-sm font-medium text-rose-900">{title}</h3>
    {message && (
      <p className="mt-1 max-w-md text-xs text-rose-700 leading-relaxed">
        {message}
      </p>
    )}
    {onRetry && (
      <Button variant="secondary" size="sm" onClick={onRetry} className="mt-4">
        <RefreshCw className="h-3.5 w-3.5" />
        Try again
      </Button>
    )}
  </div>
);
