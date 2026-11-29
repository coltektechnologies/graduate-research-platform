import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import type { FeatureItem } from '@/features/platform/website/types';

const ACCENTS = {
  none: '',
  blue: 'border-l-4 border-l-primary',
  teal: 'border-l-4 border-l-accent',
} as const;

const TINTS = {
  none: 'bg-surface',
  blue: 'bg-primary-soft/50',
  teal: 'bg-accent-soft/60',
  violet: 'bg-violet-soft',
} as const;

export interface FeatureCardProps {
  item: FeatureItem;
  /** Shows a numbered pill, e.g. 1 → "01". */
  number?: number;
  accent?: keyof typeof ACCENTS;
  tint?: keyof typeof TINTS;
  /** Title only, for short labels. */
  compact?: boolean;
  /** Hides the text on phones, leaving the number and title. */
  hideTextOnMobile?: boolean;
  className?: string;
}

/** Card with an optional number or icon, a title and a short text. Lifts on hover. */
export function FeatureCard({ item, number, accent = 'none', tint = 'none', compact = false, hideTextOnMobile = false, className }: FeatureCardProps) {
  return (
    <article
      className={cn(
        'group flex h-full flex-col rounded-md border border-border shadow-xs',
        hideTextOnMobile && 'max-sm:gap-2 max-sm:py-4',
        compact ? 'justify-center gap-1 px-5 py-4' : 'gap-3 p-5 sm:p-6',
        'transition-[transform,box-shadow,border-color] duration-300 ease-standard',
        'hover:-translate-y-1 hover:border-border-strong hover:shadow-md',
        TINTS[tint],
        ACCENTS[accent],
        className,
      )}
    >
      {number !== undefined && (
        <span className="w-fit rounded-pill bg-surface-muted px-2.5 py-0.5 type-caption text-fg-muted tabular-nums transition-colors group-hover:bg-primary-soft group-hover:text-primary">
          {String(number).padStart(2, '0')}
        </span>
      )}
      {item.icon && (
        <span className="inline-flex size-10 items-center justify-center rounded-sm bg-primary-soft text-primary transition-transform duration-300 group-hover:scale-110">
          <Icon name={item.icon} size="md" />
        </span>
      )}
      <h3 className="type-card-heading text-fg">{item.title}</h3>
      {item.text && <p className={cn('type-body text-fg-muted', hideTextOnMobile && 'hidden sm:block')}>{item.text}</p>}
    </article>
  );
}
