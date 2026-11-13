import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Toaster } from '@/shared/components/ui/Toast';
import { ToastContext, type ToastApi, type ToastItem, type ToastOptions } from '@/shared/hooks/useToast';

const DEFAULT_DURATION = 4000;
const MAX_VISIBLE = 4;

let nextId = 0;

/** Holds the list of toasts and renders them once for the whole app. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback(({ title, description, tone = 'info', duration = DEFAULT_DURATION }: ToastOptions) => {
    nextId += 1;
    const toast: ToastItem = { id: nextId, title, description, tone, duration };
    setToasts((current) => [...current, toast].slice(-MAX_VISIBLE));
    return toast.id;
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      dismiss,
      success: (title, description) => show({ title, description, tone: 'success' }),
      error: (title, description) => show({ title, description, tone: 'error' }),
      warning: (title, description) => show({ title, description, tone: 'warning' }),
      info: (title, description) => show({ title, description, tone: 'info' }),
    }),
    [show, dismiss],
  );

  return (
    <ToastContext value={api}>
      {children}
      <Toaster toasts={toasts} onDismiss={dismiss} />
    </ToastContext>
  );
}
