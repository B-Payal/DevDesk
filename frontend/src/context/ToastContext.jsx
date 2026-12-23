import { createContext, useCallback, useState } from "react";

export const ToastContext = createContext(null);

let toastCounter = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, description = "", variant = "info", duration = 4500 }) => {
      const id = ++toastCounter;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
      return id;
    },
    [removeToast]
  );

  const toast = {
    success: (title, description) =>
      addToast({ title, description, variant: "success" }),
    error: (title, description) =>
      addToast({ title, description, variant: "error", duration: 6000 }),
    info: (title, description) =>
      addToast({ title, description, variant: "info" }),
    warning: (title, description) =>
      addToast({ title, description, variant: "warning", duration: 5500 }),
  };

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, toast }}>
      {children}
    </ToastContext.Provider>
  );
};
