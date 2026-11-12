import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import type { StageState } from '../content';

export interface StageTrackerProps {
  stages: readonly { label: string; state: StageState }[];
  className?: string;
}

const DOT: Record<StageState, string> = {
  done: 'bg-accent text-fg-inverse border-accent',
  current: 'bg-surface border-primary text-primary shadow-[0_0_0_4px_var(--rts-color-primary-soft)]',
  upcoming: 'bg-surface border-border-strong text-fg-subtle',
};

/** Horizontal lifecycle stage indicator. */
export function StageTracker({ stages, className }: StageTrackerProps) {
  return (
    <ol className={cn('grid', className)} style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}>
      {stages.map((stage, index) => {
        const isLast = index === stages.length - 1;
        return (
          <li key={stage.label} className="relative flex flex-col items-center gap-2 text-center">
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-2.5 left-1/2 h-0.5 w-full',
                  stage.state === 'done' ? 'bg-accent' : 'bg-border',
                )}
              />
            )}
            <span
              className={cn('relative z-10 inline-flex size-5 items-center justify-center rounded-full border-2', DOT[stage.state])}
            >
              {stage.state === 'done' && <Icon name="check" size="xs" strokeWidth={3} />}
              {stage.state === 'current' && <span className="size-1.5 rounded-full bg-primary" />}
            </span>
            <span
              className={cn(
                'text-micro leading-tight',
                stage.state === 'current' ? 'font-semibold text-fg' : 'text-fg-muted max-sm:sr-only',
              )}
            >
              {stage.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
