import { useId, useState } from 'react';
import { Icon } from '@/shared/components/icons';
import { StatusBadge, controlClasses } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import type { SampleRecord } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Reveal } from '../common/Reveal';

export interface SearchPreviewProps {
  title: string;
  placeholder: string;
  emptyText: string;
  records: SampleRecord[];
}

/** Phone-only sample search over a few repository records, shown under the hero. */
export function SearchPreview({ title, placeholder, emptyText, records }: SearchPreviewProps) {
  const inputId = useId();
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const results = term
    ? records.filter((record) => `${record.title} ${record.meta}`.toLowerCase().includes(term))
    : records;

  return (
    <section className="py-6 md:hidden">
      <Container>
        <Reveal className="rounded-lg border border-border bg-surface p-5 shadow-sm">
          <label htmlFor={inputId} className="type-card-heading text-fg">
            {title}
          </label>
          <div className="relative mt-3">
            <Icon name="search" size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-subtle" />
            <input
              id={inputId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={placeholder}
              className={cn(controlClasses('md', false), 'pl-9')}
            />
          </div>
          <ul className="mt-3 flex flex-col gap-2" aria-live="polite">
            {results.map((record) => (
              <li
                key={record.title}
                className="flex animate-rise items-center gap-3 rounded-sm border border-border px-3 py-2.5 transition-colors hover:border-border-strong"
              >
                <span aria-hidden="true" className="inline-flex size-8 shrink-0 items-center justify-center rounded-xs bg-primary-soft text-primary">
                  <Icon name="book" size="sm" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate type-label text-fg">{record.title}</span>
                  <span className="truncate type-caption text-fg-muted">{record.meta}</span>
                </span>
                <StatusBadge tone={record.visibility.tone}>{record.visibility.label}</StatusBadge>
              </li>
            ))}
            {results.length === 0 && <li className="py-3 text-center type-caption text-fg-muted">{emptyText}</li>}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
