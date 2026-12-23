import { cn } from '@/shared/utils/cn';
import { staggerStyle } from '@/shared/utils/stagger';

/** White strip of short product highlights, each with a coloured dot. */
export function HighlightStrip({ items }: { items: string[] }) {
  return (
    <ul className="stagger grid grid-cols-1 gap-x-6 gap-y-3 rounded-md border border-border bg-surface px-5 py-4 shadow-xs min-[480px]:grid-cols-2 lg:flex lg:justify-between">
      {items.map((item, index) => (
        <li key={item} style={staggerStyle(index + 4)} className="flex items-center gap-2.5 type-label text-fg">
          <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', index === 0 ? 'bg-primary' : 'bg-accent')} />
          {item}
        </li>
      ))}
    </ul>
  );
}
