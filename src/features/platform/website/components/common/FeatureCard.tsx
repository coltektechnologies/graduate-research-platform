import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import type { FeatureItem } from '@/features/platform/website/types';

const ACCENTS = {
  none: '',
  blue: 'border-l-4 border-l-primary',
  teal: 'border-l-4 border-l-accent',
} as const;

export interface FeatureCardProps {
  item: FeatureItem;
  /** Shows a numbered pill, e.g. 1 → "01". */
  number?: number;
  accent?: keyof typeof ACCENTS;
  className?: string;
}

/** Card with an optional number or icon, a title and a short text. Lifts on hover. */
export function FeatureCard({ item, number, accent = 'none', className }: FeatureCardProps) {
  return (
    <article
      className={cn(
        'group flex h-full flex-col gap-3 rounded-md border border-border bg-surface p-5 shadow-xs sm:p-6',
        'transition-[transform,box-shadow,border-color] duration-300 ease-standard',
        'hover:-translate-y-1 hover:border-border-strong hover:shadow-md',
        ACCENTS[accent],
        className,
      )}
    >
      {number !== undefined && (
        <span className="w-fit rounded-pill bg-surface-muted px-2.5 py-0.5 text-micro font-semibold text-fg-muted tabular-nums">
          {String(number).padStart(2, '0')}
        </span>
      )}
      {item.icon && (
        <span className="inline-flex size-10 items-center justify-center rounded-sm bg-primary-soft text-primary transition-transform duration-300 group-hover:scale-110">
          <Icon name={item.icon} size="md" />
        </span>
      )}
      <h3 className="text-body-lg font-semibold text-fg">{item.title}</h3>
      <p className="text-body text-fg-muted">{item.text}</p>
    </article>
  );
}
