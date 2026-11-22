import { useMemo, useState } from 'react';
import { buttonClasses, EmptyState, Input, ListRow, Select } from '@/shared/components/ui';
import type { AuditEvent } from '@/shared/types/platform';
import { formatRelativeDay, toDateInputValue } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { AuditCategoryBadge } from './AuditEventView';
import { PLATFORM_VIEW_TEXT } from './content';

const TEXT = PLATFORM_VIEW_TEXT.auditList;
const ALL = 'all';
const DAY_MS = 86_400_000;
const PRESET_DAYS = { today: 1, week: 7, month: 30 } as const;
/** Days covered when a custom range is first opened. */
const DEFAULT_RANGE_DAYS = 7;
type DateFilter = keyof typeof TEXT.dates;
const DATE_FILTERS = Object.keys(TEXT.dates) as DateFilter[];

interface Filters {
  search: string;
  action: string;
  actor: string;
  tenant: string;
  date: DateFilter;
  from: string;
  to: string;
}

const EMPTY_FILTERS: Filters = { search: '', action: ALL, actor: ALL, tenant: ALL, date: 'all', from: '', to: '' };

const distinct = (values: (string | null)[]) => [...new Set(values.filter((value): value is string => Boolean(value)))].sort((a, b) => a.localeCompare(b));

const toOptions = (values: string[], allLabel: string) => [{ value: ALL, label: allLabel }, ...values.map((value) => ({ value, label: value }))];

/** True when the event falls inside the chosen date filter. */
const inDateRange = (event: AuditEvent, filters: Filters, now: Date) => {
  const at = new Date(event.at).getTime();
  if (filters.date === 'all') return true;
  if (filters.date === 'custom') {
    const from = filters.from ? new Date(`${filters.from}T00:00:00`).getTime() : -Infinity;
    const to = filters.to ? new Date(`${filters.to}T23:59:59`).getTime() : Infinity;
    return at >= from && at <= to;
  }
  return at >= now.getTime() - PRESET_DAYS[filters.date] * DAY_MS;
};

export interface AuditListProps {
  events: AuditEvent[];
  linkFor: (event: AuditEvent) => string;
  /** Reference date for "Today", "Yesterday" and the date presets. */
  now: Date;
  /** Show the tenant filter for cross-tenant views. */
  showTenant?: boolean;
}

/** Filterable list of audit events, shared by every role that reads audit history. */
export function AuditList({ events, linkFor, now, showTenant = true }: AuditListProps) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const set = (next: Partial<Filters>) => setFilters((current) => ({ ...current, ...next }));

  const actions = useMemo(() => distinct(events.map((event) => event.action)), [events]);
  const actors = useMemo(() => distinct(events.map((event) => event.actorName)), [events]);
  const tenants = useMemo(() => distinct(events.map((event) => event.institutionName)), [events]);

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return events.filter(
      (event) =>
        (!query || [event.actorName, event.action, event.targetLabel, event.summary].some((value) => value.toLowerCase().includes(query))) &&
        (filters.action === ALL || event.action === filters.action) &&
        (filters.actor === ALL || event.actorName === filters.actor) &&
        (filters.tenant === ALL || event.institutionName === filters.tenant) &&
        inDateRange(event, filters, now),
    );
  }, [events, filters, now]);

  return (
    <div className="flex flex-col gap-4">
      <div className={showTenant ? 'grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))]' : 'grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]'}>
        <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" size="md" value={filters.search} onChange={(e) => set({ search: e.target.value })} />
        <Select aria-label={TEXT.action} size="md" options={toOptions(actions, TEXT.allActions)} value={filters.action} onChange={(e) => set({ action: e.target.value })} />
        <Select aria-label={TEXT.actor} size="md" options={toOptions(actors, TEXT.allActors)} value={filters.actor} onChange={(e) => set({ actor: e.target.value })} />
        {showTenant && (
          <Select aria-label={TEXT.tenant} size="md" options={toOptions(tenants, TEXT.allTenants)} value={filters.tenant} onChange={(e) => set({ tenant: e.target.value })} />
        )}
        <Select
          aria-label={TEXT.date}
          size="md"
          options={DATE_FILTERS.map((value) => ({ value, label: TEXT.dates[value] }))}
          value={filters.date}
          onChange={(e) => {
            const custom = e.target.value === 'custom';
            set({
              date: e.target.value,
              from: custom ? toDateInputValue(now.getTime() - DEFAULT_RANGE_DAYS * DAY_MS) : '',
              to: custom ? toDateInputValue(now) : '',
            });
          }}
        />
      </div>
      {filters.date === 'custom' && (
        <div className="animate-rise grid grid-cols-2 gap-3 md:max-w-md md:self-end">
          <Input label={TEXT.from} type="date" size="md" value={filters.from} max={filters.to || undefined} onChange={(e) => set({ from: e.target.value })} />
          <Input label={TEXT.to} type="date" size="md" value={filters.to} min={filters.from || undefined} onChange={(e) => set({ to: e.target.value })} />
        </div>
      )}
      {filtered.length === 0 ? (
        <EmptyState filtered onClearFilters={() => setFilters(EMPTY_FILTERS)} />
      ) : (
        <div key={`${filters.action}-${filters.actor}-${filters.tenant}-${filters.date}`} className="stagger flex flex-col gap-2.5">
          {filtered.map((event, index) => (
            <ListRow
              key={event.id}
              to={linkFor(event)}
              style={staggerStyle(index)}
              overline={formatRelativeDay(event.at, now, TEXT.yesterday)}
              title={event.actorName}
              subtitle={event.actorRole}
              columns="minmax(0,1.2fr) minmax(0,2fr) minmax(0,0.8fr) auto"
              meta={[
                <div key="action" className="flex flex-col">
                  <span className="type-body-medium text-fg">{event.action}</span>
                  <span>{event.institutionName && showTenant ? `${event.targetLabel} · ${event.institutionName}` : event.targetLabel}</span>
                </div>,
              ]}
              badges={<AuditCategoryBadge event={event} />}
              action={<span className={buttonClasses({ variant: 'secondary', size: 'sm' })}>{PLATFORM_VIEW_TEXT.audit.view}</span>}
            />
          ))}
        </div>
      )}
    </div>
  );
}
