import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ReviewStatusBadge, SUPERVISOR_ROLE_LABELS } from '@/shared/components/lifecycle';
import { buttonClasses, Card, EmptyState, Input, PageHeader, Panel, QueryView, SegmentedControl, SkeletonList, StatusBadge } from '@/shared/components/ui';
import type { ReviewStatus } from '@/shared/types/lifecycle';
import { formatDate, formatDateTime } from '@/shared/utils/format';
import { versionLabel } from '@/shared/utils/lifecycle';
import { staggerStyle } from '@/shared/utils/stagger';
import { REVIEWS_TEXT } from '@/features/lifecycle/students/content';
import { useMyReviews } from '@/features/lifecycle/students/hooks';
import type { LinksProps, StudentReviewRow } from '@/features/lifecycle/students/types';

const TEXT = REVIEWS_TEXT;
type Filter = ReviewStatus | 'all';
const FILTERS: readonly Filter[] = ['all', 'pending', 'changes_requested', 'approved'];

const matchesSearch = (row: StudentReviewRow, query: string) => {
  const text = query.trim().toLowerCase();
  return !text || `${versionLabel(row.version)} ${row.review.reviewerName} ${SUPERVISOR_ROLE_LABELS[row.review.reviewerRole]}`.toLowerCase().includes(text);
};

/** Student-visible review outcomes across submitted versions (Figma S11). */
export function StudentReviewsScreen({ links }: LinksProps) {
  const reviews = useMyReviews();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const searched = useMemo(() => (reviews.data ?? []).filter((row) => matchesSearch(row, query)), [reviews.data, query]);
  const filtered = searched.filter((row) => filter === 'all' || row.review.status === filter);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <QueryView
        query={reviews}
        loading={<SkeletonList rows={3} />}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="reviews" title={TEXT.emptyTitle} description={TEXT.emptyText} />}
      >
        {() => (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" value={query} onChange={(event) => setQuery(event.target.value)} containerClassName="md:max-w-md md:flex-1" />
              <StatusBadge tone="neutral" aria-live="polite">
                {TEXT.count(filtered.length)}
              </StatusBadge>
            </div>
            <SegmentedControl
              ariaLabel={TEXT.filterLabel}
              options={FILTERS.map((value) => ({ value, label: TEXT.filters[value], count: searched.filter((row) => value === 'all' || row.review.status === value).length }))}
              value={filter}
              onChange={setFilter}
            />
            {filtered.length === 0 ? (
              <EmptyState
                filtered
                onClearFilters={() => {
                  setQuery('');
                  setFilter('all');
                }}
              />
            ) : (
              <ol key={filter} className="stagger flex flex-col gap-3">
                {filtered.map((row, index) => (
                  <li key={row.review.id} style={staggerStyle(index)}>
                    <Card padding="lg" className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] md:items-center">
                      <div className="flex flex-col gap-1">
                        <p className="type-card-heading text-fg">{versionLabel(row.version)}</p>
                        <p className="type-body text-fg-muted">{`${row.review.reviewerName} · ${SUPERVISOR_ROLE_LABELS[row.review.reviewerRole]}`}</p>
                      </div>
                      <div className="flex flex-col items-start gap-1.5">
                        <ReviewStatusBadge status={row.review.status} size="sm" />
                        <span className="type-label text-fg-muted">{row.review.decidedAt ? formatDateTime(row.review.decidedAt) : TEXT.due(formatDate(row.review.dueAt))}</span>
                      </div>
                      <Link to={links.review(row.review.id)} className={buttonClasses({ variant: 'secondary' })}>
                        {TEXT.view}
                      </Link>
                    </Card>
                  </li>
                ))}
              </ol>
            )}
            <Panel tone="info" title={TEXT.noteTitle} size="sm">
              {TEXT.noteText}
            </Panel>
          </div>
        )}
      </QueryView>
    </div>
  );
}
