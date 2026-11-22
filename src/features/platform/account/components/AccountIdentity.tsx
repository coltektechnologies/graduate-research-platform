import type { ReactNode } from 'react';
import { StatusBadge } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import { getInitials } from '@/shared/utils/format';

export interface AccountIdentityProps {
  name: string;
  detail: string;
  badge: string;
  badgeTone?: 'success' | 'info';
  /** Text on the right of wide cards. */
  aside?: ReactNode;
  size?: 'md' | 'lg';
  className?: string;
}

/** Account owner summary with an initials tile, name and state badge. */
export function AccountIdentity({ name, detail, badge, badgeTone = 'success', aside, size = 'lg', className }: AccountIdentityProps) {
  const large = size === 'lg';

  return (
    <div
      className={cn(
        'flex flex-col gap-4 rounded-md border sm:flex-row sm:items-center',
        large ? 'border-info/20 bg-info-soft p-6' : 'border-border bg-surface p-4 shadow-xs',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex shrink-0 animate-pop-in items-center justify-center rounded-md bg-brand-teal font-semibold text-on-dark',
          large ? 'size-20 text-section' : 'size-11 text-caption',
        )}
      >
        {getInitials(name)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={cn('text-fg', large ? 'type-section' : 'type-card-heading')}>{name}</p>
        <p className="text-caption text-fg-muted">{detail}</p>
        {large && (
          <StatusBadge tone={badgeTone} size="sm" dot className="mt-1">
            {badge}
          </StatusBadge>
        )}
      </div>
      {!large && (
        <StatusBadge tone={badgeTone} dot>
          {badge}
        </StatusBadge>
      )}
      {aside && <div className="max-w-xs text-caption text-fg-muted">{aside}</div>}
    </div>
  );
}
