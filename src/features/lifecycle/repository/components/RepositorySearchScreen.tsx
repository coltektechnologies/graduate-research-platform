import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { REPOSITORY_ACCESS_LABELS, RepositoryAccessBadge } from '@/shared/components/lifecycle';
import { Button, buttonClasses, Card, EmptyState, Input, PageHeader, Pagination, QueryView, Select, SkeletonList } from '@/shared/components/ui';
import type { RepositoryAccess } from '@/shared/types/lifecycle';
import { staggerStyle } from '@/shared/utils/stagger';
import { SEARCH_TEXT } from '@/features/lifecycle/repository/content';
import { useRepositoryFacets, useRepositorySearch } from '@/features/lifecycle/repository/hooks';
import type { LinksProps, RepositoryFilters } from '@/features/lifecycle/repository/types';

const TEXT = SEARCH_TEXT;
const PAGE_SIZE = 5;
const ACCESS_VALUES: readonly RepositoryAccess[] = ['open', 'institution', 'embargoed'];
const EMPTY: RepositoryFilters = { query: '', programme: 'all', year: 'all', access: 'all' };

/** Search completed institutional research (Figma S15, AI10). */
export function RepositorySearchScreen({ links }: LinksProps) {
  const [draft, setDraft] = useState('');
  const [filters, setFilters] = useState<RepositoryFilters>(EMPTY);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const results = useRepositorySearch(filters);
  const facets = useRepositoryFacets();
  const filtered = filters.query !== '' || filters.programme !== 'all' || filters.year !== 'all' || filters.access !== 'all';

  const update = (patch: Partial<RepositoryFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    update({ query: draft.trim() });
  };

  const clearAll = () => {
    setDraft('');
    setFilters(EMPTY);
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <form role="search" onSubmit={onSearch} className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]">
        <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" value={draft} onChange={(event) => setDraft(event.target.value)} />
        <Button type="submit">{TEXT.submit}</Button>
        <Button type="button" variant="secondary" leftIcon="filter" aria-expanded={showFilters} onClick={() => setShowFilters((open) => !open)}>
          {showFilters ? TEXT.hideFilters : TEXT.filters}
        </Button>
      </form>
      {showFilters && (
        <Card padding="md" className="grid animate-rise grid-cols-1 items-end gap-3 md:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
          <Select
            label={TEXT.programme}
            options={[{ value: 'all', label: TEXT.allProgrammes }, ...(facets.data?.programmes ?? []).map((value) => ({ value, label: value }))]}
            value={filters.programme}
            onChange={(event) => update({ programme: event.target.value })}
          />
          <Select
            label={TEXT.year}
            options={[{ value: 'all', label: TEXT.allYears }, ...(facets.data?.years ?? []).map((value) => ({ value, label: value }))]}
            value={filters.year}
            onChange={(event) => update({ year: event.target.value })}
          />
          <Select<RepositoryAccess | 'all'>
            label={TEXT.access}
            options={[{ value: 'all', label: TEXT.allAccess }, ...ACCESS_VALUES.map((value) => ({ value, label: REPOSITORY_ACCESS_LABELS[value] }))]}
            value={filters.access}
            onChange={(event) => update({ access: event.target.value })}
          />
          <Button variant="ghost" onClick={clearAll} disabled={!filtered}>
            {TEXT.clear}
          </Button>
        </Card>
      )}
      <QueryView query={results} loading={<SkeletonList rows={3} />}>
        {(records) => {
          if (records.length === 0) {
            return filtered ? <EmptyState filtered onClearFilters={clearAll} /> : <EmptyState icon="repository" title={TEXT.emptyTitle} description={TEXT.emptyText} />;
          }
          const pageCount = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
          const current = Math.min(page, pageCount);
          const visible = records.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
          return (
            <div className="flex flex-col gap-4">
              <p className="type-label text-fg-muted" aria-live="polite">
                {TEXT.results(records.length)}
              </p>
              <ol key={`${current}:${filters.query}`} className="stagger flex flex-col gap-3">
                {visible.map((record, index) => (
                  <li key={record.id} style={staggerStyle(index)}>
                    <Card padding="lg" className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div className="flex flex-col gap-2">
                        <p className="type-card-heading text-fg">{record.title}</p>
                        <p className="type-body text-fg-muted">{`${record.author} · ${record.programme} · ${record.year}`}</p>
                        <RepositoryAccessBadge status={record.access} size="sm" />
                      </div>
                      <Link to={links.record(record.id)} className={buttonClasses({ variant: 'secondary' })}>
                        {TEXT.view}
                      </Link>
                    </Card>
                  </li>
                ))}
              </ol>
              {pageCount > 1 && <Pagination page={current} pageCount={pageCount} onPageChange={setPage} summary={{ pageSize: PAGE_SIZE, total: records.length }} />}
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
