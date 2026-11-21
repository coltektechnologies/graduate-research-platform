import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AUDIT_CATEGORY_LABELS, AuditCategoryBadge, PLATFORM_VIEW_TEXT } from '@/shared/components/platform';
import { buttonClasses, EmptyState, Input, ListRow, PageHeader, Panel, QueryView, Select } from '@/shared/components/ui';
import type { AuditCategory } from '@/shared/types/platform';
import { formatRelativeDay } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { platformNow } from '@/features/platform/platform-admin/api/security';
import { AUDIT_TEXT } from '@/features/platform/platform-admin/content/operations';
import { usePlatformAudit } from '@/features/platform/platform-admin/hooks';
import type { LinksProps } from '@/features/platform/platform-admin/types';

const TEXT = AUDIT_TEXT;
const ALL = 'all';
const DAY_MS = 86_400_000;
const PERIOD_DAYS = { all: Infinity, today: 1, week: 7, month: 30 } as const;
type Period = keyof typeof PERIOD_DAYS;

interface Filters {
  search: string;
  category: AuditCategory | typeof ALL;
  institution: string;
  period: Period;
}

const EMPTY_FILTERS: Filters = { search: '', category: ALL, institution: ALL, period: 'all' };

/** Platform governance history with filters. */
export function AuditScreen({ links }: LinksProps) {
  const audit = usePlatformAudit();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const now = platformNow();

  const institutions = useMemo(
    () => [...new Set((audit.data ?? []).map((event) => event.institutionName).filter((name): name is string => Boolean(name)))].sort(),
    [audit.data],
  );

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const since = now.getTime() - PERIOD_DAYS[filters.period] * DAY_MS;
    return (audit.data ?? []).filter(
      (event) =>
        (!query || [event.actorName, event.action, event.targetLabel, event.summary].some((value) => value.toLowerCase().includes(query))) &&
        (filters.category === ALL || event.category === filters.category) &&
        (filters.institution === ALL || event.institutionName === filters.institution) &&
        (filters.period === 'all' || new Date(event.at).getTime() >= since),
    );
  }, [audit.data, filters, now]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" size="md" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <Select
          aria-label={TEXT.category}
          size="md"
          options={[{ value: ALL, label: TEXT.category }, ...(Object.keys(AUDIT_CATEGORY_LABELS) as AuditCategory[]).map((value) => ({ value, label: AUDIT_CATEGORY_LABELS[value] }))]}
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value as Filters['category'] })}
        />
        <Select
          aria-label={TEXT.institution}
          size="md"
          options={[{ value: ALL, label: TEXT.institution }, ...institutions.map((name) => ({ value: name, label: name }))]}
          value={filters.institution}
          onChange={(e) => setFilters({ ...filters, institution: e.target.value })}
        />
        <Select
          aria-label={TEXT.period}
          size="md"
          options={(Object.keys(TEXT.periods) as Period[]).map((value) => ({ value, label: TEXT.periods[value] }))}
          value={filters.period}
          onChange={(e) => setFilters({ ...filters, period: e.target.value as Period })}
        />
      </div>
      <QueryView query={audit} isEmpty={(list) => list.length === 0} empty={<EmptyState icon="audit" title={TEXT.emptyTitle} description={TEXT.emptyText} />}>
        {() =>
          filtered.length === 0 ? (
            <EmptyState filtered onClearFilters={() => setFilters(EMPTY_FILTERS)} />
          ) : (
            <div className="stagger flex flex-col gap-2.5">
              {filtered.map((event, index) => (
                <ListRow
                  key={event.id}
                  style={staggerStyle(index)}
                  overline={formatRelativeDay(event.at, now, TEXT.yesterday)}
                  title={event.actorName}
                  subtitle={event.actorRole}
                  columns="minmax(0,1.2fr) minmax(0,2fr) minmax(0,0.8fr) auto"
                  meta={[
                    <div key="action" className="flex flex-col">
                      <span className="type-body-medium text-fg">{event.action}</span>
                      <span>{event.targetLabel}</span>
                    </div>,
                  ]}
                  badges={<AuditCategoryBadge event={event} />}
                  action={
                    <Link to={links.auditEvent(event.id)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                      {PLATFORM_VIEW_TEXT.audit.view}
                    </Link>
                  }
                />
              ))}
            </div>
          )
        }
      </QueryView>
      <Panel size="sm">{TEXT.note}</Panel>
    </div>
  );
}
