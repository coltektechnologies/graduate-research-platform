import { useMemo, useState } from 'react';
import { HEALTH_SIGNAL_LABELS, HealthSignalBadge, LIFECYCLE_LABELS, LifecycleBadge } from '@/shared/components/platform';
import { buttonClasses, EmptyState, Input, ListRow, PageHeader, QueryView, Select, SkeletonList } from '@/shared/components/ui';
import type { HealthSignal, InstitutionLifecycle } from '@/shared/types/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { INSTITUTIONS_TEXT, OV_COMMON } from '@/features/platform/operations/content';
import { useInstitutions } from '@/features/platform/operations/hooks';
import type { LinksProps } from '@/features/platform/operations/types';
import { APP_CONFIG } from '@/shared/config/app';

/** The backend has no per-institution health signal, so the health filter shows in preview only. */
const MOCK_ONLY = APP_CONFIG.useMocks;

const TEXT = INSTITUTIONS_TEXT;
const ALL = 'all';

interface Filters {
  search: string;
  lifecycle: InstitutionLifecycle | typeof ALL;
  health: HealthSignal | typeof ALL;
}

const EMPTY_FILTERS: Filters = { search: '', lifecycle: ALL, health: ALL };

const options = <T extends string>(labels: Record<T, string>, allLabel: string) => [
  { value: ALL, label: allLabel },
  ...(Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] })),
];

/** Read-only list of institutions with lifecycle and health. */
export function InstitutionsScreen({ links }: LinksProps) {
  const institutions = useInstitutions();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return (institutions.data ?? []).filter(
      (item) =>
        (!query || [item.name, item.shortName, item.tenantKey].some((value) => value.toLowerCase().includes(query))) &&
        (filters.lifecycle === ALL || item.lifecycle === filters.lifecycle) &&
        (filters.health === ALL || item.health === filters.health),
    );
  }, [institutions.data, filters]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))]">
        <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" size="md" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <Select
          aria-label={TEXT.lifecycleLabel}
          size="md"
          options={options(LIFECYCLE_LABELS, TEXT.lifecycle)}
          value={filters.lifecycle}
          onChange={(e) => setFilters({ ...filters, lifecycle: e.target.value as Filters['lifecycle'] })}
        />
        {MOCK_ONLY && (
        <Select
          aria-label={TEXT.healthLabel}
          size="md"
          options={options(HEALTH_SIGNAL_LABELS, TEXT.health)}
          value={filters.health}
          onChange={(e) => setFilters({ ...filters, health: e.target.value as Filters['health'] })}
        />
        )}
      </div>
      <QueryView
        query={institutions}
        loading={<SkeletonList rows={6} />}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="institutions" title={TEXT.emptyTitle} description={TEXT.emptyText} />}
      >
        {() =>
          filtered.length === 0 ? (
            <EmptyState filtered onClearFilters={() => setFilters(EMPTY_FILTERS)} />
          ) : (
            <div className="stagger flex flex-col gap-2.5">
              {filtered.map((item, index) => (
                <ListRow
                  key={item.id}
                  to={links.institution(item.id)}
                  style={staggerStyle(index)}
                  overline={item.shortName}
                  title={item.name}
                  subtitle={item.region}
                  meta={
                    item.partial
                      ? []
                      : [
                          <div key="usage" className="flex flex-col">
                            <span className="type-body-medium text-fg">{TEXT.users(item.users)}</span>
                            <span>{TEXT.cases(item.researchCases)}</span>
                          </div>,
                        ]
                  }
                  badges={
                    <>
                      <LifecycleBadge lifecycle={item.lifecycle} />
                      {!item.partial && <HealthSignalBadge signal={item.health} />}
                    </>
                  }
                  action={<span className={buttonClasses({ variant: 'secondary', size: 'sm' })}>{OV_COMMON.view}</span>}
                />
              ))}
            </div>
          )
        }
      </QueryView>
    </div>
  );
}
