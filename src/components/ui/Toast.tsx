import React, { createContext, useCallback, useContext, useState } from 'react';
import { Icon } from './Icon';

export type ToastTone = 'success' | 'info' | 'warning' | 'error';

interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_CLASSES: Record<ToastTone, { container: string; icon: string }> = {
  success: {
    container: 'border-emerald-200 bg-brand-mint-soft text-brand-dark',
    icon: 'check_circle',
  },
  info: {
    container: 'border-surface-border bg-white text-ink',
    icon: 'info',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: 'warning',
  },
  error: {
    container: 'border-red-200 bg-red-50 text-red-900',
    icon: 'error',
  },
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastTone = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => dismiss(id), 4000);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="no-print pointer-events-none fixed bottom-20 right-4 z-50 flex flex-col gap-2 md:bottom-5"
      >
        {toasts.map((toast) => {
          const style = TONE_CLASSES[toast.tone];
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-card border px-4 py-3 text-sm font-medium shadow-elevated ${style.container}`}
            >
              <Icon name={style.icon} size={18} filled />
              <span className="flex-1">{toast.message}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(toast.id)}
                className="rounded p-0.5 opacity-70 hover:opacity-100"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
