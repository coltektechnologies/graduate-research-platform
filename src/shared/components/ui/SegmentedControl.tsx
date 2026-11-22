import { cn } from '@/shared/utils/cn';

export interface SegmentOption<V extends string = string> {
  value: V;
  label: string;
  count?: number;
}

export interface SegmentedControlProps<V extends string = string> {
  options: readonly SegmentOption<V>[];
  value: V;
  onChange: (value: V) => void;
  ariaLabel: string;
  className?: string;
}

/** Row of pill buttons for switching a list filter. */
export function SegmentedControl<V extends string = string>({ options, value, onChange, ariaLabel, className }: SegmentedControlProps<V>) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cn('flex flex-wrap gap-2', className)}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex h-control-sm items-center gap-2 rounded-pill border px-4 type-label',
              'transition-[background-color,border-color,color,transform] duration-150 ease-standard active:scale-95',
              selected
                ? 'border-primary/30 bg-primary-soft text-primary'
                : 'border-border bg-surface text-fg-muted hover:border-border-strong hover:text-fg',
            )}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={cn('rounded-pill px-1.5 type-caption', selected ? 'bg-surface text-primary' : 'bg-surface-muted')}>
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
