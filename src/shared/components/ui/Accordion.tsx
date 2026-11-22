import { useId, useState, type ReactNode } from 'react';
import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import { staggerStyle } from '@/shared/utils/stagger';

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** Item open on first render. */
  defaultOpenId?: string | null;
  className?: string;
}

/** Stacked questions that expand one at a time. */
export function Accordion({ items, defaultOpenId = null, className }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);
  const baseId = useId();

  return (
    <ul className={cn('stagger flex flex-col divide-y divide-border', className)}>
      {items.map((item, index) => {
        const open = openId === item.id;
        const panelId = `${baseId}-${item.id}`;
        return (
          <li key={item.id} style={staggerStyle(index)}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenId(open ? null : item.id)}
              className="flex w-full items-center justify-between gap-3 py-3.5 text-left type-body-medium text-fg transition-colors hover:text-primary"
            >
              {item.title}
              <Icon name="chevronDown" size="sm" className={cn('shrink-0 text-fg-muted transition-transform duration-200', open && 'rotate-180')} />
            </button>
            {open && (
              <div id={panelId} className="animate-grow-y origin-top pb-4 type-body text-fg-muted">
                {item.content}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
