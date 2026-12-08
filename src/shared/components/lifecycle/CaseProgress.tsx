import type { ReactNode } from 'react';
import { Icon } from '@/shared/components/icons';
import { Card, CardHeader } from '@/shared/components/ui';
import type { CaseStage } from '@/shared/types/lifecycle';
import { cn } from '@/shared/utils/cn';
import { PROGRESS_STEPS, progressIndex } from '@/shared/utils/lifecycle';
import { LIFECYCLE_TEXT, PROGRESS_LABELS } from './content';

export interface CaseProgressProps {
  stage: CaseStage;
  /** Line under the tracker, e.g. the current action owner and deadline. */
  footer?: ReactNode;
  className?: string;
}

/** Five-step research case progress tracker (Figma S03). */
export function CaseProgress({ stage, footer, className }: CaseProgressProps) {
  const current = progressIndex(stage);

  return (
    <Card padding="lg" className={cn('flex flex-col gap-5', className)}>
      <CardHeader className="mb-0" title={LIFECYCLE_TEXT.progressTitle} />
      <ol aria-label={LIFECYCLE_TEXT.progressLabel} className="grid grid-cols-1 gap-3 sm:grid-cols-5">
        {PROGRESS_STEPS.map((step, index) => {
          const done = index < current;
          const active = index === current;
          return (
            <li key={step} aria-current={active ? 'step' : undefined} className="flex items-center gap-3">
              <span
                className={cn(
                  'inline-flex size-9 shrink-0 items-center justify-center rounded-full type-label',
                  done && 'bg-success-soft text-success',
                  active && 'bg-info-soft text-info',
                  !done && !active && 'bg-surface-muted text-fg-subtle',
                )}
              >
                {done ? <Icon name="check" size="sm" /> : active ? index + 1 : <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
              </span>
              <span className={cn('type-body', active ? 'font-medium text-fg' : 'text-fg-muted')}>{PROGRESS_LABELS[step]}</span>
            </li>
          );
        })}
      </ol>
      {footer && <p className="type-label text-fg-muted">{footer}</p>}
    </Card>
  );
}
