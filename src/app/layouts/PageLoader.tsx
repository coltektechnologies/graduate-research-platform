import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';

/** Route-level loading state (initial load and lazy page chunks). */
export function PageLoader({ fullScreen = false, label = 'Loading…' }: { fullScreen?: boolean; label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('flex items-center justify-center gap-2 text-caption text-fg-muted', fullScreen ? 'min-h-dvh' : 'min-h-64')}
    >
      <Icon name="spinner" size="md" className="animate-spin text-primary" />
      <span>{label}</span>
    </div>
  );
}
