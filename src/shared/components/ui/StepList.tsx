import type { ReactNode } from 'react';
import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import { staggerStyle } from '@/shared/utils/stagger';

export interface StepItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  done?: boolean;
  /** Badge or status shown on the right. */
  status?: ReactNode;
  /** Link or button shown at the end. */
  action?: ReactNode;
}

export interface StepListProps {
  steps: StepItem[];
  className?: string;
}

/** Numbered checklist. Finished steps show a tick. */
export function StepList({ steps, className }: StepListProps) {
  return (
    <ol className={cn('stagger flex flex-col gap-3', className)}>
      {steps.map((step, index) => (
        <li
          key={step.id}
          style={staggerStyle(index)}
          className="grid grid-cols-[auto_1fr] items-center gap-4 rounded-md border border-border bg-surface p-4 shadow-xs sm:grid-cols-[auto_1fr_auto_auto] sm:px-5"
        >
          <span
            className={cn(
              'inline-flex size-9 items-center justify-center rounded-sm type-label transition-colors',
              step.done ? 'bg-success-soft text-success' : 'bg-surface-muted text-fg-muted',
            )}
          >
            {step.done ? <Icon name="check" size="sm" className="animate-check" /> : String(index + 1).padStart(2, '0')}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="type-card-heading text-fg">{step.title}</p>
            {step.description && <p className="text-caption text-fg-muted">{step.description}</p>}
          </div>
          {step.status && <div className="col-start-2 sm:col-start-auto">{step.status}</div>}
          {step.action && <div className="col-start-2 sm:col-start-auto">{step.action}</div>}
        </li>
      ))}
    </ol>
  );
}
