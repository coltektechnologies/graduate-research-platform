import { useMemo, useState } from 'react';
import { TICKET_AREA_LABELS, TICKET_PRIORITY_LABELS, TICKET_STATUS_LABELS, TicketPriorityBadge, TicketStatusBadge } from '@/shared/components/platform';
import { buttonClasses, EmptyState, Input, ListRow, PageHeader, QueryView, Select, SkeletonList, type SelectOption } from '@/shared/components/ui';
import type { TicketArea, TicketPriority, TicketStatus } from '@/shared/types/platform';
import { formatRelativeDay } from '@/shared/utils/format';
import { isUrgentTicket } from '@/shared/utils/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { supportNow } from '@/features/platform/platform-support/api/supportApi';
import { PS_COMMON, QUEUE_TEXT } from '@/features/platform/platform-support/content';
import { useQueue } from '@/features/platform/platform-support/hooks';
import type { LinksProps } from '@/features/platform/platform-support/types';

const TEXT = QUEUE_TEXT;
const ALL = 'all';

interface Filters {
  search: string;
  status: TicketStatus | typeof ALL;
  urgency: TicketPriority | typeof ALL;
  institution: string;
  area: TicketArea | typeof ALL;
}

const EMPTY_FILTERS: Filters = { search: '', status: ALL, urgency: ALL, institution: ALL, area: ALL };

const optionsFrom = <T extends string>(labels: Record<T, string>, allLabel: string): SelectOption<T | typeof ALL>[] => [
  { value: ALL, label: allLabel },
  ...(Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] })),
];

/** Technical tickets escalated to Platform Support, filtered by status, urgency, institution and area. */
export function QueueScreen({ links }: LinksProps) {
  const queue = useQueue();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const set = (next: Partial<Filters>) => setFilters((current) => ({ ...current, ...next }));

  const institutions = useMemo(() => {
    const names = new Map((queue.data ?? []).map((ticket) => [ticket.institutionId, ticket.institutionShortName]));
    return [...names.entries()].sort((a, b) => a[1].localeCompare(b[1])).map(([value, label]) => ({ value, label }));
  }, [queue.data]);

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return (queue.data ?? []).filter(
      (ticket) =>
        (!query || [ticket.reference, ticket.title, ticket.institutionName, ticket.institutionShortName].some((value) => value.toLowerCase().includes(query))) &&
        (filters.status === ALL || ticket.status === filters.status) &&
        (filters.urgency === ALL || ticket.priority === filters.urgency) &&
        (filters.institution === ALL || ticket.institutionId === filters.institution) &&
        (filters.area === ALL || ticket.area === filters.area),
    );
  }, [queue.data, filters]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))]">
        <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" size="md" value={filters.search} onChange={(e) => set({ search: e.target.value })} />
        <Select aria-label={TEXT.status} size="md" options={optionsFrom(TICKET_STATUS_LABELS, TEXT.allStatuses)} value={filters.status} onChange={(e) => set({ status: e.target.value })} />
        <Select aria-label={TEXT.urgency} size="md" options={optionsFrom(TICKET_PRIORITY_LABELS, TEXT.allUrgency)} value={filters.urgency} onChange={(e) => set({ urgency: e.target.value })} />
        <Select
          aria-label={TEXT.institution}
          size="md"
          searchable
          options={[{ value: ALL, label: TEXT.allInstitutions }, ...institutions]}
          value={filters.institution}
          onChange={(e) => set({ institution: e.target.value })}
        />
        <Select aria-label={TEXT.area} size="md" options={optionsFrom(TICKET_AREA_LABELS, TEXT.allAreas)} value={filters.area} onChange={(e) => set({ area: e.target.value })} />
      </div>
      <QueryView
        query={queue}
        loading={<SkeletonList rows={5} />}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="ticket" title={TEXT.emptyTitle} description={TEXT.emptyText} />}
      >
        {() =>
          filtered.length === 0 ? (
            <EmptyState filtered onClearFilters={() => setFilters(EMPTY_FILTERS)} />
          ) : (
            <div key={`${filters.status}-${filters.urgency}-${filters.institution}-${filters.area}`} className="stagger flex flex-col gap-2.5">
              {filtered.map((ticket, index) => (
                <ListRow
                  key={ticket.id}
                  to={links.ticket(ticket.id)}
                  style={staggerStyle(index)}
                  overline={`${ticket.reference} · ${formatRelativeDay(ticket.updatedAt, supportNow(), PS_COMMON.yesterday)}`}
                  title={ticket.institutionShortName}
                  subtitle={TICKET_AREA_LABELS[ticket.area]}
                  meta={[
                    <div key="subject" className="flex flex-col">
                      <span className="type-body-medium text-fg">{ticket.title}</span>
                      <span>{ticket.assignee ?? PS_COMMON.unassigned}</span>
                    </div>,
                  ]}
                  badges={
                    <>
                      <TicketStatusBadge status={ticket.status} />
                      {isUrgentTicket(ticket) && <TicketPriorityBadge priority={ticket.priority} />}
                    </>
                  }
                  action={<span className={buttonClasses({ variant: 'secondary', size: 'sm' })}>{TEXT.openTicket}</span>}
                />
              ))}
            </div>
          )
        }
      </QueryView>
    </div>
  );
}
