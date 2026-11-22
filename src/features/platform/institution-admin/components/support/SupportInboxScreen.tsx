import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TICKET_CATEGORY_LABELS, TicketStatusBadge } from '@/shared/components/platform';
import { buttonClasses, EmptyState, Input, ListRow, PageHeader, Panel, QueryView, SegmentedControl, SkeletonList } from '@/shared/components/ui';
import { formatRelativeDay } from '@/shared/utils/format';
import { isTicketOpen } from '@/shared/utils/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { tenantNow, type TenantTicketView } from '@/features/platform/institution-admin/api/supportApi';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { SUPPORT_INBOX_TEXT } from '@/features/platform/institution-admin/content/support';
import { useTenantTickets } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = SUPPORT_INBOX_TEXT;
type Filter = keyof typeof TEXT.filters;

const MATCHES: Record<Filter, (ticket: TenantTicketView) => boolean> = {
  all: () => true,
  institution: (ticket) => ticket.owner === 'institution' && isTicketOpen(ticket),
  escalated: (ticket) => ticket.owner === 'platform' && isTicketOpen(ticket),
  resolved: (ticket) => !isTicketOpen(ticket),
};

/** Tickets raised by institution users, with ownership and status. */
export function SupportInboxScreen({ links }: LinksProps) {
  const tickets = useTenantTickets();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (tickets.data ?? []).filter(
      (ticket) => MATCHES[filter](ticket) && (!query || [ticket.reference, ticket.title, ticket.reportedBy].some((value) => value.toLowerCase().includes(query))),
    );
  }, [tickets.data, filter, search]);

  const options = (Object.keys(TEXT.filters) as Filter[]).map((value) => ({
    value,
    label: TEXT.filters[value],
    count: (tickets.data ?? []).filter(MATCHES[value]).length,
  }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={TEXT.title}
        description={TEXT.description}
        actions={
          <Link to={links.supportAccess} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            {TEXT.accessLink}
          </Link>
        }
      />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SegmentedControl ariaLabel={TEXT.filterLabel} options={options} value={filter} onChange={setFilter} />
        <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" size="md" value={search} onChange={(e) => setSearch(e.target.value)} containerClassName="lg:w-80" />
      </div>
      <QueryView
        query={tickets}
        loading={<SkeletonList rows={4} />}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="inbox" title={TEXT.emptyTitle} description={TEXT.emptyText} />}
      >
        {() =>
          filtered.length === 0 ? (
            <EmptyState
              filtered
              title={IA_COMMON.emptyFiltered.title}
              description={IA_COMMON.emptyFiltered.description}
              onClearFilters={() => {
                setFilter('all');
                setSearch('');
              }}
            />
          ) : (
            <div key={filter} className="stagger flex flex-col gap-2.5">
              {filtered.map((ticket, index) => (
                <ListRow
                  key={ticket.id}
                  to={links.supportTicket(ticket.id)}
                  style={staggerStyle(index)}
                  overline={`${ticket.reference} · ${formatRelativeDay(ticket.updatedAt, tenantNow(), IA_COMMON.yesterday)}`}
                  title={ticket.title}
                  subtitle={TEXT.reportedBy(ticket.reportedBy, ticket.reportedByRole)}
                  meta={[
                    <div key="routing" className="flex flex-col">
                      <span className="type-body-medium text-fg">{TICKET_CATEGORY_LABELS[ticket.category]}</span>
                      <span>{ticket.owner === 'institution' ? TEXT.ownerInstitution : TEXT.ownerPlatform}</span>
                    </div>,
                  ]}
                  badges={<TicketStatusBadge status={ticket.status} />}
                  action={<span className={buttonClasses({ variant: 'secondary', size: 'sm' })}>{TEXT.open}</span>}
                />
              ))}
            </div>
          )
        }
      </QueryView>
      <Panel size="sm" title={TEXT.routingTitle}>
        {TEXT.routingText}
      </Panel>
    </div>
  );
}
