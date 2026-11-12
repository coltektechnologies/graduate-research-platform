import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon, type IconName } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';

export interface DropdownItem {
  id: string;
  label: ReactNode;
  icon?: IconName;
  description?: ReactNode;
  tone?: 'default' | 'danger';
  disabled?: boolean;
  onSelect?: () => void;
}

export interface DropdownSection {
  id: string;
  label?: ReactNode;
  items: DropdownItem[];
}

export interface DropdownProps {
  /** Render prop for the trigger; spread `triggerProps` onto your button. */
  trigger: (state: { open: boolean; triggerProps: DropdownTriggerProps }) => ReactNode;
  sections: DropdownSection[];
  header?: ReactNode;
  align?: 'start' | 'end';
  side?: 'bottom' | 'top';
  className?: string;
}

export interface DropdownTriggerProps {
  id: string;
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls': string;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
}

const MENU_ITEM_SELECTOR = '[role="menuitem"]:not([aria-disabled="true"])';

const focusMenuItem = (menu: HTMLElement | null, index: number) => {
  const items = menu?.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR);
  if (!items?.length) return;
  items[(index + items.length) % items.length]?.focus();
};

/** Accessible menu with outside-click, Escape and arrow-key support. */
export function Dropdown({ trigger, sections, header, align = 'end', side = 'bottom', className }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerId = useId();
  const menuId = useId();

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) document.getElementById(triggerId)?.focus();
  }, [triggerId]);

  const focusItem = (index: number) => focusMenuItem(menuRef.current, index);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    const frame = requestAnimationFrame(() => focusMenuItem(menuRef.current, 0));
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, close]);

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR) ?? []);
    const current = items.indexOf(document.activeElement as HTMLElement);
    const keyActions: Record<string, () => void> = {
      ArrowDown: () => focusItem(current + 1),
      ArrowUp: () => focusItem(current - 1),
      Home: () => focusItem(0),
      End: () => focusItem(items.length - 1),
      Escape: () => close(),
      Tab: () => close(false),
    };
    const action = keyActions[event.key];
    if (!action) return;
    if (event.key !== 'Tab') event.preventDefault();
    action();
  };

  const triggerProps: DropdownTriggerProps = {
    id: triggerId,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': menuId,
    onClick: () => setOpen((value) => !value),
    onKeyDown: (event) => {
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setOpen(true);
      }
    },
  };

  return (
    <div ref={rootRef} className="relative inline-flex">
      {trigger({ open, triggerProps })}
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          tabIndex={-1}
          aria-labelledby={triggerId}
          onKeyDown={onMenuKeyDown}
          className={cn(
            'absolute z-50 min-w-56 animate-pop-in overflow-hidden rounded-md border border-border bg-surface p-1.5 shadow-md',
            align === 'end' ? 'right-0' : 'left-0',
            side === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2',
            className,
          )}
        >
          {header && <div className="border-b border-border px-2.5 pt-1.5 pb-2.5 mb-1.5">{header}</div>}
          {sections.map((section, sectionIndex) => (
            <div
              key={section.id}
              role="group"
              className={cn(sectionIndex > 0 && 'mt-1.5 border-t border-border pt-1.5')}
            >
              {section.label && (
                <p className="px-2.5 pt-1 pb-1.5 text-micro font-semibold tracking-wide text-fg-subtle uppercase">
                  {section.label}
                </p>
              )}
              {section.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  aria-disabled={item.disabled || undefined}
                  onClick={() => {
                    if (item.disabled) return;
                    item.onSelect?.();
                    close();
                  }}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-xs px-2.5 py-2 text-left text-body outline-none',
                    'transition-colors duration-100 focus:bg-surface-muted hover:bg-surface-muted',
                    item.tone === 'danger' ? 'text-danger' : 'text-fg',
                    item.disabled && 'cursor-not-allowed opacity-50',
                  )}
                >
                  {item.icon && (
                    <Icon name={item.icon} size="sm" className={item.tone === 'danger' ? 'text-danger' : 'text-fg-muted'} />
                  )}
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate">{item.label}</span>
                    {item.description && <span className="text-caption text-fg-muted">{item.description}</span>}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
