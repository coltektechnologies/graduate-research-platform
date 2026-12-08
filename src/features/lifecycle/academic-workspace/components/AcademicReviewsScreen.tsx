import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClasses, Card, EmptyState, Input, PageHeader, QueryView, SegmentedControl, SkeletonList } from '@/shared/components/ui';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { staggerStyle } from '@/shared/utils/stagger';
import { QUEUE_TEXT, WORK_KIND_LABELS } from '@/features/lifecycle/academic-workspace/content';
import { useAcademicWork } from '@/features/lifecycle/academic-workspace/hooks';
import type { LinksProps, WorkItem } from '@/features/lifecycle/academic-workspace/types';
import { DueBadge } from './work';
import { workHref } from './workLinks';

const TEXT = QUEUE_TEXT;
type Filter = keyof typeof TEXT.filters;

const MATCHES: Record<Filter, (item: WorkItem) => boolean> = {
  all: () => true,
  due_soon: (item) => item.attention === 'due_soon',
  overdue: (item) => item.attention === 'overdue',
  corrections: (item) => item.kind === 'correction',
  title: (item) => item.kind === 'title',
  clearance: (item) => item.kind === 'clearance',
};

/** Queue of thesis reviews, title decisions, correction verifications and clearances (Figma AI05). */
export function AcademicReviewsScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const work = useAcademicWork();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const hod = user.role === 'HOD';
  const filters: Filter[] = hod ? ['all', 'due_soon', 'overdue', 'clearance'] : ['all', 'due_soon', 'overdue', 'corrections', 'title'];
  const searched = useMemo(() => {
    const text = query.trim().toLowerCase();
    return (work.data ?? []).filter((item) => !text || `${item.studentName} ${item.label} ${item.caseId}`.toLowerCase().includes(text));
  }, [work.data, query]);
  const filtered = searched.filter(MATCHES[filter]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={hod ? TEXT.description.department : TEXT.description.supervision} />
      <QueryView query={work} loading={<SkeletonList rows={4} />} isEmpty={(list) => list.length === 0} empty={<EmptyState icon="reviews" title={TEXT.emptyTitle} description={TEXT.emptyText} />}>
        {() => (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" value={query} onChange={(event) => setQuery(event.target.value)} containerClassName="lg:max-w-md lg:flex-1" />
              <SegmentedControl
                ariaLabel={TEXT.filterLabel}
                options={filters.map((value) => ({ value, label: TEXT.filters[value], count: searched.filter(MATCHES[value]).length }))}
                value={filter}
                onChange={setFilter}
              />
            </div>
            {filtered.length === 0 ? (
              <EmptyState
                filtered
                title={TEXT.filteredTitle}
                onClearFilters={() => {
                  setQuery('');
                  setFilter('all');
                }}
              />
            ) : (
              <ol key={filter} className="stagger flex flex-col gap-3">
                {filtered.map((item, index) => (
                  <li key={item.id} style={staggerStyle(index)}>
                    <Card padding="lg" className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-center">
                      <span className="type-body-medium text-fg">{item.studentName}</span>
                      <span className="flex flex-col">
                        <span className="type-body text-fg">{item.label}</span>
                        <span className="type-caption text-fg-muted">{`${WORK_KIND_LABELS[item.kind]} · ${item.caseId}`}</span>
                      </span>
                      <DueBadge attention={item.attention} dueAt={item.dueAt} kind={item.kind} />
                      <Link to={workHref(item, links)} className={buttonClasses({ variant: 'secondary' })}>
                        {TEXT.open}
                      </Link>
                    </Card>
                  </li>
                ))}
              </ol>
            )}
            <p className="type-caption text-fg-muted">{TEXT.note}</p>
          </div>
        )}
      </QueryView>
    </div>
  );
}
