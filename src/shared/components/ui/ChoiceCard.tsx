import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import { PANEL_TONES, TONE_TEXT, type PanelTone } from './variants';

export interface ChoiceCardProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: IconName;
  /** Content under the description, e.g. a date field. */
  children?: ReactNode;
  selected?: boolean;
  tone?: PanelTone;
  onSelect: () => void;
  /** Trailing text such as "Selected". */
  trailing?: ReactNode;
  className?: string;
}

/** Selectable card used for decisions and preferences. */
export function ChoiceCard({ title, description, icon, children, selected = false, tone, onSelect, trailing, className }: ChoiceCardProps) {
  return (
    <div
      className={cn(
        'relative flex flex-col gap-2 rounded-md border p-5 text-left transition-[border-color,box-shadow,transform] duration-200 ease-standard',
        tone ? PANEL_TONES[tone] : 'border-border bg-surface',
        selected ? 'border-primary shadow-[0_0_0_2px_var(--color-primary)]' : 'hover:-translate-y-px hover:shadow-md',
        className,
      )}
    >
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className="absolute inset-0 rounded-md focus-visible:outline-2 focus-visible:outline-primary"
      >
        <span className="sr-only">{title}</span>
      </button>
      <div className="pointer-events-none flex items-start gap-3">
        {icon && (
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xs bg-surface-muted text-fg">
            <Icon name={icon} size="sm" />
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className={cn('type-card-heading', tone ? TONE_TEXT[tone] : 'text-fg')}>{title}</p>
          {description && <p className="text-caption text-fg-muted">{description}</p>}
        </div>
        {trailing ?? (
          <span
            aria-hidden="true"
            className={cn(
              'mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors',
              selected ? 'border-primary bg-primary text-primary-fg' : 'border-border-strong bg-surface',
            )}
          >
            {selected && <Icon name="check" size="xs" className="animate-check" />}
          </span>
        )}
      </div>
      {children && <div className="relative z-10">{children}</div>}
    </div>
  );
}
