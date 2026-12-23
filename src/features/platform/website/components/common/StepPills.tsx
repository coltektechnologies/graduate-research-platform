import { cn } from '@/shared/utils/cn';
import type { StepPill } from '@/features/platform/website/types';

const DOTS: Record<StepPill['tone'], string> = {
  neutral: 'bg-fg-subtle',
  info: 'bg-primary',
  success: 'bg-illus-green',
  warning: 'bg-illus-gold',
  danger: 'bg-danger',
};

export interface StepPillsProps {
  items: StepPill[];
  /** Shows 1, 2, 3 in place of the coloured dot. */
  numbered?: boolean;
  /** Index of the pill to emphasise. */
  active?: number;
  /** One full-width pill per row on phones. */
  stackOnMobile?: boolean;
  className?: string;
}

/** Row of small white pills joined by a moving dashed line. */
export function StepPills({ items, numbered = false, active, stackOnMobile = false, className }: StepPillsProps) {
  return (
    <ol className={cn('relative flex w-fit max-w-full flex-wrap items-center gap-2 sm:gap-3', stackOnMobile && 'max-sm:w-full max-sm:flex-col max-sm:items-stretch', className)}>
      <svg aria-hidden="true" className="absolute inset-x-4 top-1/2 hidden h-1 -translate-y-1/2 sm:block" preserveAspectRatio="none">
        <line x1="0" y1="2" x2="100%" y2="2" stroke="var(--color-illus-line)" strokeWidth="2" strokeDasharray="4 12" className="animate-flow" />
      </svg>
      {items.map((item, index) => (
        <li
          key={item.label}
          style={{ animationDelay: `${index * 90}ms` }}
          className={cn(
            'relative inline-flex animate-node-in items-center gap-2 rounded-sm border bg-surface px-3 py-2 type-label text-fg shadow-xs',
            'transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-sm',
            index === active ? 'border-primary shadow-sm ring-2 ring-primary/15' : 'border-border',
          )}
        >
          {numbered ? (
            <span
              className={cn(
                'inline-flex size-5 items-center justify-center rounded-full type-caption transition-colors',
                index === active ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg-muted',
              )}
            >
              {index + 1}
            </span>
          ) : (
            <span aria-hidden="true" className={cn('size-2 rounded-full', DOTS[item.tone])} />
          )}
          {item.label}
        </li>
      ))}
    </ol>
  );
}
