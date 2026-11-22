import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@/shared/components/icons';
import { useBreakpoint } from '@/shared/hooks/useMediaQuery';
import { cn } from '@/shared/utils/cn';
import { UI_TEXT } from './config';
import { Field } from './Field';
import { controlClasses, type ControlSize } from './variants';

const TEXT = UI_TEXT.select;
const EXIT_MS = 160;
const GAP_PX = 6;
const PANEL_MAX_PX = 288;
const PANEL_WIDTH_PX = 352;
const EDGE_PX = 16;
const SEARCH_THRESHOLD = 8;
const TYPEAHEAD_RESET_MS = 600;

export interface SelectOption<V extends string = string> {
  value: V;
  label: string;
  disabled?: boolean;
}

/** Same shape as a native change event, so callers read `event.target.value`. */
export interface SelectChangeEvent<V extends string = string> {
  target: { value: V; name?: string };
}

export interface SelectProps<V extends string = string> {
  options: readonly SelectOption<V>[];
  value?: V;
  defaultValue?: V;
  onChange?: (event: SelectChangeEvent<V>) => void;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  size?: ControlSize;
  id?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  /** Shows a search box at the top of the list. On by default for long lists. */
  searchable?: boolean;
  className?: string;
  containerClassName?: string;
  'aria-label'?: string;
  ref?: Ref<HTMLButtonElement>;
}

type Phase = 'closed' | 'open' | 'closing';

interface Placement {
  style: CSSProperties;
  above: boolean;
}

const placementFor = (trigger: HTMLElement): Placement => {
  const rect = trigger.getBoundingClientRect();
  const below = window.innerHeight - rect.bottom - GAP_PX;
  const above = below < PANEL_MAX_PX && rect.top > below;
  const anchorRight = rect.left + PANEL_WIDTH_PX > window.innerWidth - EDGE_PX;
  return {
    above,
    style: {
      ...(anchorRight ? { right: Math.max(EDGE_PX, window.innerWidth - rect.right) } : { left: rect.left }),
      minWidth: rect.width,
      maxWidth: Math.min(PANEL_WIDTH_PX, window.innerWidth - EDGE_PX * 2),
      ...(above ? { bottom: window.innerHeight - rect.top + GAP_PX } : { top: rect.bottom + GAP_PX }),
      ['--drop-offset' as string]: above ? `${GAP_PX}px` : `-${GAP_PX}px`,
    },
  };
};

/** Animated dropdown that replaces the native select. Keyboard, search and mobile sheet included. */
export function Select<V extends string = string>({
  options,
  value,
  defaultValue,
  onChange,
  label,
  hint,
  error,
  placeholder,
  size = 'lg',
  id,
  name,
  required,
  disabled,
  searchable,
  className,
  containerClassName,
  'aria-label': ariaLabel,
  ref,
}: SelectProps<V>) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listId = `${triggerId}-list`;
  const desktop = useBreakpoint('tablet');
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const typeahead = useRef({ text: '', at: 0 });

  const [internal, setInternal] = useState<V | undefined>(defaultValue);
  const current = value !== undefined ? value : internal;
  const [phase, setPhase] = useState<Phase>('closed');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);

  const withSearch = searchable ?? options.length > SEARCH_THRESHOLD;
  const selected = options.find((option) => option.value === current);
  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return text ? options.filter((option) => option.label.toLowerCase().includes(text)) : options;
  }, [options, query]);

  const setTriggerRef = (node: HTMLButtonElement | null) => {
    triggerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  const open = () => {
    if (disabled || phase === 'open') return;
    const trigger = triggerRef.current;
    if (!trigger) return;
    setHost(trigger.closest('dialog') ?? document.body);
    setPlacement(placementFor(trigger));
    setQuery('');
    const index = options.findIndex((option) => option.value === current);
    setActive(Math.max(0, index));
    setPhase('open');
  };

  const close = useCallback((refocus = true) => {
    setPhase((state) => (state === 'open' ? 'closing' : state));
    if (refocus) triggerRef.current?.focus();
  }, []);

  const choose = (option: SelectOption<V> | undefined) => {
    if (!option || option.disabled) return;
    if (value === undefined) setInternal(option.value);
    if (option.value !== current) onChange?.({ target: { value: option.value, name } });
    close();
  };

  useEffect(() => {
    if (phase !== 'closing') return;
    const timer = window.setTimeout(() => setPhase('closed'), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'open') return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      close(false);
    };
    const onMove = () => {
      if (triggerRef.current) setPlacement(placementFor(triggerRef.current));
    };
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('resize', onMove);
    window.addEventListener('scroll', onMove, true);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('resize', onMove);
      window.removeEventListener('scroll', onMove, true);
    };
  }, [phase, close]);

  useLayoutEffect(() => {
    if (phase !== 'open') return;
    if (withSearch) searchRef.current?.focus();
    else listRef.current?.focus();
  }, [phase, withSearch]);

  useEffect(() => {
    if (phase !== 'open') return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, phase]);

  const move = (step: number) => {
    if (visible.length === 0) return;
    const order = visible.map((_, offset) => (active + step * (offset + 1) + visible.length * visible.length) % visible.length);
    const next = order.find((index) => !visible[index]?.disabled);
    if (next !== undefined) setActive(next);
  };

  const jumpTo = (letter: string) => {
    const now = Date.now();
    const state = typeahead.current;
    state.text = now - state.at > TYPEAHEAD_RESET_MS ? letter : state.text + letter;
    state.at = now;
    const index = visible.findIndex((option) => !option.disabled && option.label.toLowerCase().startsWith(state.text));
    if (index >= 0) setActive(index);
  };

  const onPanelKey = (event: KeyboardEvent<HTMLElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        move(-1);
        break;
      case 'Home':
        event.preventDefault();
        setActive(0);
        break;
      case 'End':
        event.preventDefault();
        setActive(visible.length - 1);
        break;
      case 'Enter':
        event.preventDefault();
        choose(visible[active]);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        close();
        break;
      case 'Tab':
        close(false);
        break;
      default:
        if (!withSearch && event.key.length === 1) jumpTo(event.key.toLowerCase());
    }
  };

  const onTriggerKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (phase === 'open') {
      onPanelKey(event);
      return;
    }
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      open();
    }
  };

  const shown = phase !== 'closed';
  const closing = phase === 'closing';
  const activeId = visible[active] ? `${listId}-${active}` : undefined;

  const list = (
    <ul
      ref={listRef}
      id={listId}
      role="listbox"
      tabIndex={-1}
      aria-labelledby={triggerId}
      aria-activedescendant={withSearch ? undefined : activeId}
      className="flex max-h-60 flex-col gap-0.5 overflow-y-auto p-1.5 outline-none"
    >
      {visible.length === 0 ? (
        <li className="px-3 py-2.5 type-caption text-fg-muted">{TEXT.noMatches}</li>
      ) : (
        visible.map((option, index) => {
          const isSelected = option.value === current;
          return (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              data-index={index}
              role="option"
              aria-selected={isSelected}
              aria-disabled={option.disabled || undefined}
              onPointerMove={() => !option.disabled && setActive(index)}
              onClick={() => choose(option)}
              onKeyDown={(event) => event.key === 'Enter' && choose(option)}
              className={cn(
                'flex cursor-pointer items-center justify-between gap-3 rounded-sm px-3 py-2.5 type-body whitespace-nowrap transition-colors duration-100',
                index === active && 'bg-surface-muted',
                isSelected ? 'font-medium text-primary' : 'text-fg',
                option.disabled && 'cursor-not-allowed opacity-50',
              )}
            >
              <span className="min-w-0 truncate">{option.label}</span>
              {isSelected && <Icon name="check" size="sm" className="animate-check shrink-0" />}
            </li>
          );
        })
      )}
    </ul>
  );

  const search = withSearch && (
    <div className="border-b border-border p-2">
      <div className="relative">
        <Icon name="search" size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-subtle" />
        <input
          ref={searchRef}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={activeId}
          aria-label={TEXT.search}
          placeholder={TEXT.search}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          className={cn(controlClasses('sm', false), 'pl-9')}
        />
      </div>
    </div>
  );

  const panel =
    shown && host && placement
      ? createPortal(
          desktop ? (
            <div
              ref={panelRef}
              role="presentation"
              onKeyDown={onPanelKey}
              style={placement.style}
              className={cn(
                'fixed z-50 overflow-hidden rounded-md border border-border bg-surface shadow-lg',
                placement.above ? 'origin-bottom' : 'origin-top',
                closing ? 'animate-drop-out' : 'animate-drop-in',
              )}
            >
              {search}
              {list}
            </div>
          ) : (
            <div className="fixed inset-0 z-50 flex flex-col justify-end">
              <button
                type="button"
                aria-label={TEXT.close}
                tabIndex={-1}
                onClick={() => close()}
                className={cn('absolute inset-0 bg-fg/30', closing ? 'animate-fade-out' : 'animate-fade-in')}
              />
              <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={triggerId}
                className={cn(
                  'relative flex max-h-[70vh] flex-col overflow-hidden rounded-t-lg border border-border bg-surface pb-[env(safe-area-inset-bottom)] shadow-lg',
                  closing ? 'animate-sheet-down' : 'animate-sheet-up',
                )}
              >
                <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                  <span className="type-card-heading text-fg">{label ?? ariaLabel ?? placeholder ?? TEXT.placeholder}</span>
                  <button type="button" aria-label={TEXT.close} onClick={() => close()} className="text-fg-muted hover:text-fg">
                    <Icon name="close" size="sm" />
                  </button>
                </div>
                <div role="presentation" onKeyDown={onPanelKey} className="flex min-h-0 flex-col">
                  {search}
                  {list}
                </div>
              </div>
            </div>
          ),
          host,
        )
      : null;

  return (
    <Field id={triggerId} label={label} hint={hint} error={error} required={required} className={containerClassName}>
      <button
        ref={setTriggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={phase === 'open'}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-required={required || undefined}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error || hint ? `${triggerId}-message` : undefined}
        disabled={disabled}
        onClick={() => (phase === 'open' ? close() : open())}
        onKeyDown={onTriggerKey}
        className={cn(
          controlClasses(size, Boolean(error)),
          'relative flex cursor-pointer items-center pr-10 text-left',
          phase === 'open' && !error && 'border-primary shadow-[0_0_0_1px_var(--color-primary)]',
          className,
        )}
      >
        <span className={cn('min-w-0 flex-1 truncate', !selected && 'text-fg-subtle')}>{selected?.label ?? placeholder ?? TEXT.placeholder}</span>
        <Icon
          name="chevronDown"
          size="sm"
          className={cn(
            'pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-fg-subtle transition-transform duration-200 ease-standard',
            phase === 'open' && 'rotate-180 text-primary',
          )}
        />
      </button>
      {name && <input type="hidden" name={name} value={current ?? ''} />}
      {panel}
    </Field>
  );
}
