import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export interface DescriptionItem {
  label: ReactNode;
  value: ReactNode;
  /** Let the item span the full width. */
  wide?: boolean;
}

export interface DescriptionListProps {
  items: DescriptionItem[];
  columns?: 1 | 2;
  /** Show label and value on one line instead of stacked. */
  inline?: boolean;
  className?: string;
}

const COLUMNS = { 1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2' } as const;

/** Label and value pairs for detail screens. */
export function DescriptionList({ items, columns = 2, inline = false, className }: DescriptionListProps) {
  return (
    <dl className={cn('grid grid-cols-1 gap-x-8 gap-y-4', COLUMNS[columns], className)}>
      {items.map((item, index) => (
        <div
          key={index}
          className={cn(
            'min-w-0',
            inline ? 'grid grid-cols-[minmax(0,9rem)_1fr] items-baseline gap-3' : 'flex flex-col gap-1',
            item.wide && 'sm:col-span-full',
          )}
        >
          <dt className="text-caption text-fg-muted">{item.label}</dt>
          <dd className="type-body-medium break-words text-fg">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
