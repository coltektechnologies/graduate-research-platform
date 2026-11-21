import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { staggerStyle } from '@/shared/utils/stagger';
import type { BadgeTone } from './variants';

export interface TimelineEntry {
  id: string;
  /** Time or date shown in the first column. */
  time: ReactNode;
  title: ReactNode;
  detail?: ReactNode;
  tone?: BadgeTone;
}

export interface TimelineProps {
  items: TimelineEntry[];
  className?: string;
}

const DOT_TONES: Record<BadgeTone, string> = {
  info: 'bg-info',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  neutral: 'bg-border-strong',
};

/** Time-ordered list of events with a connecting line. */
export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={cn('stagger flex flex-col', className)}>
      {items.map((item, index) => (
        <li key={item.id} style={staggerStyle(index)} className="relative grid grid-cols-[4.5rem_1rem_1fr] gap-x-3 pb-5 last:pb-0">
          <span className="pt-0.5 text-caption text-fg-muted tabular-nums">{item.time}</span>
          <span className="relative flex justify-center">
            <span className={cn('relative z-10 mt-1.5 size-2.5 rounded-full ring-4 ring-surface', DOT_TONES[item.tone ?? 'neutral'])} />
            {index < items.length - 1 && <span aria-hidden="true" className="absolute top-3 bottom-[-1.25rem] w-px bg-border" />}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="type-body-medium text-fg">{item.title}</p>
            {item.detail && <p className="text-caption text-fg-muted">{item.detail}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
