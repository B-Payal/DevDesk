export const Card = ({ children, className = "", ...props }) => {
  return (
    <div
      className={`rounded-xl bg-white/90 backdrop-blur-md border border-slate-200/90 shadow-xs ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = "" }) => (
  <div className={`px-5 py-4 border-b border-slate-100 ${className}`}>
    {children}
  </div>
);

export const CardContent = ({ children, className = "" }) => (
  <div className={`p-5 ${className}`}>{children}</div>
);
