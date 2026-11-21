import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export interface ValueCompareProps {
  currentLabel: ReactNode;
  currentValue: ReactNode;
  nextLabel: ReactNode;
  nextValue: ReactNode;
  className?: string;
}

/** Current value beside the requested value. */
export function ValueCompare({ currentLabel, currentValue, nextLabel, nextValue, className }: ValueCompareProps) {
  return (
    <div className={cn('grid gap-4 sm:grid-cols-2', className)}>
      <div className="flex flex-col gap-2 rounded-md border border-border bg-surface-muted p-5">
        <p className="type-caption text-fg-muted uppercase">{currentLabel}</p>
        <p className="type-section text-fg">{currentValue}</p>
      </div>
      <div className="flex animate-rise flex-col gap-2 rounded-md border border-info/25 bg-info-soft p-5">
        <p className="type-caption text-info uppercase">{nextLabel}</p>
        <p className="type-section text-fg">{nextValue}</p>
      </div>
    </div>
  );
}
