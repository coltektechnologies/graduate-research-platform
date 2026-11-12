import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export interface TabItem<V extends string = string> {
  value: V;
  label: ReactNode;
  /** Optional count shown beside the label. */
  count?: number;
  disabled?: boolean;
  content?: ReactNode;
}

export interface TabsProps<V extends string = string> {
  items: readonly TabItem<V>[];
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  /** Label for assistive tech when the tab list has no visible heading. */
  ariaLabel?: string;
  className?: string;
  panelClassName?: string;
}

/** Figma "Tab": underline style, active = primary text + 2px primary indicator. */
export function Tabs<V extends string = string>({
  items,
  value,
  defaultValue,
  onValueChange,
  ariaLabel,
  className,
  panelClassName,
}: TabsProps<V>) {
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const [internal, setInternal] = useState<V | undefined>(defaultValue ?? items[0]?.value);
  const active = value ?? internal;
  const enabled = items.filter((item) => !item.disabled);

  const select = (next: V) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = enabled.findIndex((item) => item.value === active);
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: enabled.length - 1,
    };
    const target = moves[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = enabled[(target + enabled.length) % enabled.length];
    if (!next) return;
    select(next.value);
    listRef.current?.querySelector<HTMLElement>(`[data-value="${next.value}"]`)?.focus();
  };

  const activeItem = items.find((item) => item.value === active);

  return (
    <div className={className}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        className="flex gap-6 overflow-x-auto border-b border-border [scrollbar-width:none]"
      >
        {items.map((item) => {
          const selected = item.value === active;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.value}`}
              data-value={item.value}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.value}`}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => select(item.value)}
              onKeyDown={onKeyDown}
              className={cn(
                'relative -mb-px inline-flex shrink-0 items-center gap-2 border-b-2 pt-1 pb-2.5 text-body font-medium whitespace-nowrap',
                'transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
                selected ? 'border-primary text-primary' : 'border-transparent text-fg hover:text-primary',
              )}
            >
              {item.label}
              {item.count !== undefined && (
                <span
                  className={cn(
                    'rounded-pill px-1.5 text-micro leading-5',
                    selected ? 'bg-primary-soft text-primary' : 'bg-surface-muted text-fg-muted',
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {activeItem?.content !== undefined && (
        <div
          role="tabpanel"
          id={`${baseId}-panel-${activeItem.value}`}
          aria-labelledby={`${baseId}-tab-${activeItem.value}`}
          tabIndex={0}
          className={cn('pt-5 focus-visible:outline-none', panelClassName)}
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
}
