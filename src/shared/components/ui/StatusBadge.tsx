import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { BADGE_SIZES, BADGE_TONES, toneForStatus, type BadgeSize, type BadgeTone } from './variants';

export interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  /** Resolve tone from a domain status string instead of passing `tone`. */
  status?: string;
  size?: BadgeSize;
  dot?: boolean;
  /** Animate the dot — for live/in-progress states. */
  pulse?: boolean;
  children?: ReactNode;
}

export function StatusBadge({
  tone,
  status,
  size = 'md',
  dot = false,
  pulse = false,
  className,
  children,
  ...rest
}: StatusBadgeProps) {
  const resolvedTone = tone ?? (status ? toneForStatus(status) : 'neutral');

  return (
    <span
      className={cn(
        'inline-flex w-fit shrink-0 items-center gap-1.5 rounded-pill font-medium whitespace-nowrap',
        BADGE_TONES[resolvedTone],
        BADGE_SIZES[size],
        className,
      )}
      {...rest}
    >
      {dot && (
        <span aria-hidden="true" className={cn('size-1.5 rounded-full bg-current', pulse && 'animate-pulse-dot')} />
      )}
      {children ?? status}
    </span>
  );
}
