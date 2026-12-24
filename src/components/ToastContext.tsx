import React, { createContext, useContext, useState } from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

interface ToastItem {
  id: string;
  title: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

interface ToastContextValue {
  showToast: (title: string, variant?: ToastItem['variant']) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => undefined });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = (title: string, variant: ToastItem['variant'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-20 end-4 z-50 flex flex-col gap-2 md:bottom-5 pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[#E1E9E3] bg-white px-4 py-3 text-sm font-medium text-[#192820] shadow-sm"
          >
            {toast.variant === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1A7A56]" />}
            {toast.variant === 'info' && <Info className="h-4 w-4 shrink-0 text-[#2D7398]" />}
            {toast.variant === 'warning' && <AlertTriangle className="h-4 w-4 shrink-0 text-[#C88924]" />}
            {toast.variant === 'error' && <AlertTriangle className="h-4 w-4 shrink-0 text-[#B83E3E]" />}
            <span>{toast.title}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              aria-label="Dismiss notification"
              className="ms-1 rounded-md p-0.5 text-[#58665E] hover:bg-[#EEF3EF]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
