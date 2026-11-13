import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '@/shared/components/icons';
import type { ToastItem, ToastTone } from '@/shared/hooks/useToast';
import { cn } from '@/shared/utils/cn';

const TONE_STYLES: Record<ToastTone, { icon: IconName; color: string; bar: string }> = {
  success: { icon: 'success', color: 'text-success', bar: 'bg-success' },
  error: { icon: 'danger', color: 'text-danger', bar: 'bg-danger' },
  warning: { icon: 'warning', color: 'text-warning', bar: 'bg-warning' },
  info: { icon: 'info', color: 'text-info', bar: 'bg-info' },
};

interface ToastCardProps {
  toast: ToastItem;
  onDismiss: (id: number) => void;
}

/** A single toast. Closes itself after its duration; hovering pauses the timer. */
function ToastCard({ toast, onDismiss }: ToastCardProps) {
  const { id, title, description, tone, duration } = toast;
  const [paused, setPaused] = useState(false);
  const remaining = useRef(duration);
  const style = TONE_STYLES[tone];

  useEffect(() => {
    if (!duration || paused) return;
    const startedAt = Date.now();
    const timer = window.setTimeout(() => onDismiss(id), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current -= Date.now() - startedAt;
    };
  }, [duration, paused, id, onDismiss]);

  return (
    <li
      role={tone === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="pointer-events-auto relative flex w-full animate-slide-in items-start gap-3 overflow-hidden rounded-md border border-border bg-surface p-4 pr-10 shadow-lg sm:w-96"
    >
      <Icon name={style.icon} size="md" className={cn('mt-0.5', style.color)} />
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-body font-semibold text-fg">{title}</p>
        {description && <p className="text-caption text-fg-muted">{description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        aria-label="Close notification"
        className="absolute top-3 right-3 inline-flex size-6 cursor-pointer items-center justify-center rounded-xs text-fg-subtle transition-colors hover:bg-surface-muted hover:text-fg"
      >
        <Icon name="close" size="sm" />
      </button>
      {duration > 0 && (
        <span
          aria-hidden="true"
          style={{ animationDuration: `${duration}ms`, animationPlayState: paused ? 'paused' : 'running' }}
          className={cn('absolute bottom-0 left-0 h-0.5 w-full origin-left animate-progress', style.bar)}
        />
      )}
    </li>
  );
}

export interface ToasterProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

/** Stack of toasts: top of the screen on mobile, bottom right from tablet up. */
export function Toaster({ toasts, onDismiss }: ToasterProps) {
  return (
    <ol
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed inset-x-0 top-4 z-[70] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-6 sm:items-end sm:px-0"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </ol>
  );
}
