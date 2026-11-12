import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { CARD_PADDING, type CardPadding } from './variants';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  padding?: CardPadding;
  /** Adds hover elevation for clickable cards. */
  interactive?: boolean;
  /** Visually highlights the card (Figma: selected / focused card outline). */
  selected?: boolean;
  muted?: boolean;
}

/** Figma "Card": surface, 12px radius, hairline border, soft shadow. */
export function Card({
  as: Component = 'div',
  padding = 'md',
  interactive = false,
  selected = false,
  muted = false,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <Component
      className={cn(
        'rounded-md border border-border shadow-sm',
        muted ? 'bg-surface-muted' : 'bg-surface',
        CARD_PADDING[padding],
        interactive &&
          'cursor-pointer transition-[box-shadow,border-color] duration-200 ease-standard hover:border-border-strong hover:shadow-md',
        selected && 'border-primary shadow-[0_0_0_2px_var(--rts-color-primary)]',
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}

export function CardHeader({ title, description, actions, className, ...rest }: CardHeaderProps) {
  return (
    <div className={cn('mb-4 flex items-start justify-between gap-4', className)} {...rest}>
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-section font-semibold text-fg">{title}</h3>
        {description && <p className="text-caption text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
