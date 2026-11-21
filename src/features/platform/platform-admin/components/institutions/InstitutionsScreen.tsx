import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClasses, EmptyState, Input, ListRow, PageHeader, Panel, QueryView, Select } from '@/shared/components/ui';
import type { InstitutionLifecycle, PilotTiming } from '@/shared/types/platform';
import { formatShortDate } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { ATTENTION_LABELS, COMMON_TEXT, LIFECYCLE_LABELS, PILOT_TIMING_LABELS } from '@/features/platform/platform-admin/content/common';
import { INSTITUTIONS_TEXT } from '@/features/platform/platform-admin/content/institutions';
import { useInstitutions } from '@/features/platform/platform-admin/hooks';
import type { AttentionLevel, InstitutionView, LinksProps } from '@/features/platform/platform-admin/types';
import { AttentionBadge, LifecycleBadge } from '../common/badges';

const TEXT = INSTITUTIONS_TEXT;
const ALL = 'all';

interface Filters {
  search: string;
  lifecycle: InstitutionLifecycle | typeof ALL;
  pilot: PilotTiming | typeof ALL;
  attention: AttentionLevel | typeof ALL;
}

const EMPTY_FILTERS: Filters = { search: '', lifecycle: ALL, pilot: ALL, attention: ALL };

const options = <K extends string>(labels: Record<K, string>) => [
  { value: ALL, label: TEXT.all },
  ...(Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value] })),
];

const pilotText = (item: InstitutionView): string => {
  if (item.pilotTiming === null || item.pilotDaysRemaining === null || !item.pilot) return '—';
  if (item.pilotTiming === 'upcoming') return COMMON_TEXT.startsIn(item.pilotStartsIn ?? 0);
  if (item.pilotTiming === 'expired') return COMMON_TEXT.expiredAgo(Math.abs(item.pilotDaysRemaining));
  if (item.pilotTiming === 'ending_soon') return COMMON_TEXT.endsIn(item.pilotDaysRemaining);
  return TEXT.pilotEnds(formatShortDate(item.pilot.end));
};

/** Every tenant with its lifecycle, pilot state and attention level. */
export function InstitutionsScreen({ links }: LinksProps) {
  const institutions = useInstitutions();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const filtering = filters !== EMPTY_FILTERS;

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return (institutions.data ?? []).filter(
      (item) =>
        (!query || item.name.toLowerCase().includes(query) || item.shortName.toLowerCase().includes(query) || item.tenantKey.includes(query)) &&
        (filters.lifecycle === ALL || item.lifecycle === filters.lifecycle) &&
        (filters.pilot === ALL || item.pilotTiming === filters.pilot) &&
        (filters.attention === ALL || item.attention === filters.attention),
    );
  }, [institutions.data, filters]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={TEXT.title}
        description={TEXT.description}
        actions={
          <>
            <Link to={links.pilots} className={buttonClasses({ variant: 'secondary' })}>
              {TEXT.pilots}
            </Link>
            <Link to={links.createInstitution} className={buttonClasses({})}>
              {TEXT.create}
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <Input
          aria-label={TEXT.search}
          placeholder={TEXT.search}
          leftIcon="search"
          size="md"
          value={filters.search}
          onChange={(event) => setFilters({ ...filters, search: event.target.value })}
        />
        <Select
          aria-label={TEXT.lifecycleFilter}
          size="md"
          options={options(LIFECYCLE_LABELS).map((option) => (option.value === ALL ? { ...option, label: TEXT.lifecycleFilter } : option))}
          value={filters.lifecycle}
          onChange={(event) => setFilters({ ...filters, lifecycle: event.target.value as Filters['lifecycle'] })}
        />
        <Select
          aria-label={TEXT.pilotFilter}
          size="md"
          options={options(PILOT_TIMING_LABELS).map((option) => (option.value === ALL ? { ...option, label: TEXT.pilotFilter } : option))}
          value={filters.pilot}
          onChange={(event) => setFilters({ ...filters, pilot: event.target.value as Filters['pilot'] })}
        />
        <Select
          aria-label={TEXT.attentionFilter}
          size="md"
          options={options(ATTENTION_LABELS).map((option) => (option.value === ALL ? { ...option, label: TEXT.attentionFilter } : option))}
          value={filters.attention}
          onChange={(event) => setFilters({ ...filters, attention: event.target.value as Filters['attention'] })}
        />
      </div>

      <QueryView
        query={institutions}
        isEmpty={(list) => list.length === 0}
        empty={
          <EmptyState
            icon="institutions"
            title={TEXT.emptyTitle}
            description={TEXT.emptyText}
            action={
              <Link to={links.createInstitution} className={buttonClasses({ size: 'sm' })}>
                {TEXT.create}
              </Link>
            }
          />
        }
      >
        {() =>
          filtered.length === 0 ? (
            <EmptyState filtered onClearFilters={() => setFilters(EMPTY_FILTERS)} />
          ) : (
            <div key={filtering ? 'filtered' : 'all'} className="stagger flex flex-col gap-2.5">
              {filtered.map((item, index) => (
                <ListRow
                  key={item.id}
                  style={staggerStyle(index)}
                  title={item.name}
                  subtitle={item.shortName}
                  columns="minmax(0,2.2fr) minmax(0,0.9fr) minmax(0,1fr) minmax(0,1fr) auto"
                  meta={[<LifecycleBadge key="lifecycle" lifecycle={item.lifecycle} />, pilotText(item), <AttentionBadge key="attention" level={item.attention} />]}
                  action={
                    <Link to={links.institution(item.id)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                      {COMMON_TEXT.open}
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
