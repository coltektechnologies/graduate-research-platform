import type { HTMLAttributes, ReactNode } from 'react';
import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import { PANEL_TONES, TONE_ICON, TONE_TEXT, type PanelTone } from './variants';

export interface PanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: PanelTone;
  title?: ReactNode;
  /** Show the tone icon beside the title. */
  icon?: boolean;
  /** Buttons or links shown at the end of the panel. */
  actions?: ReactNode;
  size?: 'sm' | 'md';
  children?: ReactNode;
}

/** Tinted box for notices, boundaries, summaries and attention banners. */
export function Panel({ tone = 'neutral', title, icon = false, actions, size = 'md', className, children, ...rest }: PanelProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-md border sm:flex-row sm:items-center sm:justify-between',
        PANEL_TONES[tone],
        size === 'sm' ? 'px-4 py-3' : 'p-5',
        className,
      )}
      {...rest}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        {title && (
          <p className={cn('inline-flex items-center gap-2', size === 'sm' ? 'type-label' : 'type-card-heading', TONE_TEXT[tone])}>
            {icon && <Icon name={TONE_ICON[tone]} size="sm" />}
            {title}
          </p>
        )}
        {children && <div className={cn('text-fg-muted', size === 'sm' ? 'text-caption' : 'type-body')}>{children}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
