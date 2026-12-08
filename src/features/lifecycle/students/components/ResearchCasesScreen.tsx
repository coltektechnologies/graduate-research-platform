import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { STAGE_LABELS, StageBadge } from '@/shared/components/lifecycle';
import { buttonClasses, Card, EmptyState, Input, PageHeader, Panel, QueryView, Select, SkeletonList, StatusBadge } from '@/shared/components/ui';
import { useCurrentUser } from '@/shared/hooks/useSession';
import type { CaseStatus, ResearchCase } from '@/shared/types/lifecycle';
import { formatDate } from '@/shared/utils/format';
import { caseTitle } from '@/shared/utils/lifecycle';
import { staggerStyle } from '@/shared/utils/stagger';
import { CASES_TEXT } from '@/features/lifecycle/students/content';
import { useMyCases } from '@/features/lifecycle/students/hooks';
import type { LinksProps, StudentLinks } from '@/features/lifecycle/students/types';

const TEXT = CASES_TEXT;
type StatusFilter = CaseStatus | 'all';

const matches = (item: ResearchCase, query: string, status: StatusFilter) => {
  const text = query.trim().toLowerCase();
  const haystack = `${caseTitle(item)} ${item.programme} ${item.id}`.toLowerCase();
  return (status === 'all' || item.status === status) && (!text || haystack.includes(text));
};

function ActiveCaseCard({ item, links }: { item: ResearchCase; links: StudentLinks }) {
  return (
    <Card padding="lg" className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2">
        <StatusBadge tone="success">{TEXT.activeBadge}</StatusBadge>
        <StageBadge status={item.stage} />
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="type-section text-fg">{caseTitle(item)}</h3>
        <p className="type-body text-fg-muted">{`${item.programme} · ${item.academicYear} · ${item.id}`}</p>
      </div>
      <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1.2fr_1fr_1fr_auto]">
        <div className="flex flex-col gap-1">
          <span className="type-label text-fg-muted">{TEXT.currentStage}</span>
          <span className="type-body-medium text-fg">{STAGE_LABELS[item.stage]}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="type-label text-fg-muted">{TEXT.actionOwner}</span>
          <span className="type-body-medium text-fg">{item.actionOwner}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="type-label text-fg-muted">{TEXT.nextAction}</span>
          <span className="type-body-medium text-fg">{item.nextAction}</span>
        </div>
        <Link to={links.case(item.id)} className={buttonClasses({})}>
          {TEXT.openCase}
        </Link>
      </div>
    </Card>
  );
}

function PreviousCaseCard({ item, links }: { item: ResearchCase; links: StudentLinks }) {
  return (
    <Card padding="lg" className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-3">
        <StatusBadge tone="neutral">{TEXT.completedBadge}</StatusBadge>
        <div className="flex flex-col gap-1.5">
          <h3 className="type-card-heading text-fg">{caseTitle(item)}</h3>
          <p className="type-body text-fg-muted">{`${item.programme} · ${item.academicYear} · ${item.id}`}</p>
        </div>
        {item.completedAt && <p className="type-label text-fg-muted">{TEXT.completed(formatDate(item.completedAt), true)}</p>}
      </div>
      <Link to={links.case(item.id)} className={buttonClasses({ variant: 'secondary' })}>
        {TEXT.viewHistory}
      </Link>
    </Card>
  );
}

/** Active and historical research cases (Figma S02). */
export function ResearchCasesScreen({ links }: LinksProps) {
  const cases = useMyCases();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const filtered = useMemo(() => (cases.data ?? []).filter((item) => matches(item, query, status)), [cases.data, query, status]);
  const active = filtered.filter((item) => item.status === 'active');
  const previous = filtered.filter((item) => item.status === 'completed');
  const user = useCurrentUser();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description(user.context)} />
      <QueryView
        query={cases}
        loading={<SkeletonList rows={2} />}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="researchCases" title={TEXT.emptyTitle} description={TEXT.emptyText} />}
      >
        {() => (
          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
              <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" value={query} onChange={(event) => setQuery(event.target.value)} />
              <Select
                aria-label={TEXT.statusLabel}
                options={(['all', 'active', 'completed'] as const).map((value) => ({ value, label: TEXT.status[value] }))}
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              />
              <p className="type-label text-fg-muted md:text-right" aria-live="polite">
                {TEXT.count(filtered.length)}
              </p>
            </div>
            {filtered.length === 0 ? (
              <EmptyState
                filtered
                title={TEXT.filteredTitle}
                onClearFilters={() => {
                  setQuery('');
                  setStatus('all');
                }}
              />
            ) : (
              <>
                {active.length > 0 && (
                  <section className="stagger flex flex-col gap-4">
                    <h2 className="type-section text-fg">{TEXT.active}</h2>
                    {active.map((item, index) => (
                      <div key={item.id} style={staggerStyle(index)}>
                        <ActiveCaseCard item={item} links={links} />
                      </div>
                    ))}
                  </section>
                )}
                {previous.length > 0 && (
                  <section className="stagger flex flex-col gap-4">
                    <h2 className="type-section text-fg">{TEXT.previous}</h2>
                    {previous.map((item, index) => (
                      <div key={item.id} style={staggerStyle(index)}>
                        <PreviousCaseCard item={item} links={links} />
                      </div>
                    ))}
                  </section>
                )}
              </>
            )}
            <Panel tone="info" size="sm">
              {TEXT.note}
            </Panel>
          </div>
        )}
      </QueryView>
    </div>
  );
}
