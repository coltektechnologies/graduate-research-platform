import type { ReactNode } from 'react';
import type { IconName } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import { Button } from './Button';
import { UI_TEXT } from './config';
import { IconTile } from './IconTile';
import type { BadgeTone } from './variants';

export interface StateMessageProps {
  icon?: IconName;
  tone?: BadgeTone;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

/** Centred card for empty, filtered and error states. */
export function StateMessage({ icon = 'info', tone = 'info', title, description, action, className }: StateMessageProps) {
  return (
    <div
      className={cn(
        'flex animate-rise flex-col items-center gap-3 rounded-md border border-dashed border-border-strong bg-surface px-6 py-12 text-center',
        className,
      )}
    >
      <IconTile icon={icon} tone={tone} />
      <div className="flex max-w-md flex-col gap-1">
        <p className="type-section text-fg">{title}</p>
        {description && <p className="type-body text-fg-muted">{description}</p>}
      </div>
      {action && <div className="mt-1 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

export interface EmptyStateProps extends Partial<Omit<StateMessageProps, 'tone'>> {
  /** True when filters are hiding records rather than there being none. */
  filtered?: boolean;
  onClearFilters?: () => void;
}

/** Empty list message. Use `filtered` when filters hide records. */
export function EmptyState({ filtered = false, onClearFilters, title, description, icon, action, className }: EmptyStateProps) {
  return (
    <StateMessage
      icon={icon ?? (filtered ? 'filter' : 'info')}
      tone="info"
      title={title ?? (filtered ? UI_TEXT.filteredTitle : UI_TEXT.emptyTitle)}
      description={description ?? (filtered ? UI_TEXT.filteredDescription : UI_TEXT.emptyDescription)}
      action={
        action ??
        (filtered && onClearFilters ? (
          <Button size="sm" onClick={onClearFilters}>
            {UI_TEXT.clearFilters}
          </Button>
        ) : undefined)
      }
      className={className}
    />
  );
}

export interface ErrorStateProps {
  title?: ReactNode;
  description?: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

/** Error message with a retry button. */
export function ErrorState({ title, description, onRetry, retryLabel, className }: ErrorStateProps) {
  return (
    <StateMessage
      icon="danger"
      tone="danger"
      title={title ?? UI_TEXT.errorTitle}
      description={description ?? UI_TEXT.errorDescription}
      action={
        onRetry ? (
          <Button size="sm" variant="secondary" leftIcon="refresh" onClick={onRetry}>
            {retryLabel ?? UI_TEXT.retry}
          </Button>
        ) : undefined
      }
      className={className}
    />
  );
}
