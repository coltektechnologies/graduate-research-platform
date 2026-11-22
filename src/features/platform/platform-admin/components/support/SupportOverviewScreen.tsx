import { Link } from 'react-router-dom';
import { TicketPriorityBadge } from '@/shared/components/platform';
import { buttonClasses, EmptyState, ListRow, MetricCard, PageHeader, Panel, QueryView, SkeletonCards, SkeletonList, StatusBadge } from '@/shared/components/ui';
import { formatTime } from '@/shared/utils/format';
import { isUrgentTicket } from '@/shared/utils/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { SUPPORT_TEXT } from '@/features/platform/platform-admin/content/support';
import { useSupportOverview } from '@/features/platform/platform-admin/hooks';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { TicketStatusBadge } from '../common/badges';

const TEXT = SUPPORT_TEXT;

/** Technical support queue and support-access metadata. */
export function SupportOverviewScreen({ links }: LinksProps) {
  const overview = useSupportOverview();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={TEXT.title}
        description={TEXT.description}
        actions={
          <Link to={links.supportAccess} className={buttonClasses({ variant: 'secondary' })}>
            {TEXT.governance}
          </Link>
        }
      />
      <QueryView
        query={overview}
        loading={
          <div className="flex flex-col gap-6">
            <SkeletonCards />
            <SkeletonList />
          </div>
        }
      >
        {(data) => {
          const firstActive = data.activeAccess[0];
          return (
            <div className="flex flex-col gap-6">
              <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard style={staggerStyle(0)} label={TEXT.metrics.open} value={data.openTickets} badge={<StatusBadge size="sm" tone="warning">{TEXT.metrics.highBadge(data.highPriority)}</StatusBadge>} />
                <MetricCard style={staggerStyle(1)} label={TEXT.metrics.pending} value={data.pendingAccess} badge={<StatusBadge size="sm">{TEXT.metrics.pendingBadge}</StatusBadge>} href={links.supportAccess} />
                <MetricCard style={staggerStyle(2)} label={TEXT.metrics.expired} value={data.expiredAccess} badge={<StatusBadge size="sm">{TEXT.metrics.expiredBadge}</StatusBadge>} href={links.supportAccess} />
                <MetricCard
                  style={staggerStyle(3)}
                  label={TEXT.metrics.active}
                  value={data.activeAccess.length}
                  badge={
                    <StatusBadge size="sm" tone={firstActive ? 'success' : 'neutral'} dot={Boolean(firstActive)} pulse={Boolean(firstActive)}>
                      {firstActive?.expiresAt ? TEXT.metrics.activeBadge(formatTime(firstActive.expiresAt)) : TEXT.metrics.activeNone}
                    </StatusBadge>
                  }
                  href={links.supportAccess}
                />
              </div>

              <section className="flex flex-col gap-3">
                <h2 className="type-section text-fg">{TEXT.queueTitle}</h2>
                {data.queue.length === 0 ? (
                  <EmptyState icon="ticket" title={TEXT.emptyTitle} description={TEXT.emptyText} />
                ) : (
                  <div className="stagger flex flex-col gap-2.5">
                    {data.queue.map((ticket, index) => (
                      <ListRow
                        key={ticket.id}
                        style={staggerStyle(index)}
                        overline={ticket.reference}
                        title={ticket.title}
                        subtitle={`${ticket.institutionShortName} · ${ticket.assignee ?? TEXT.unassigned}`}
                        columns="minmax(0,2.4fr) minmax(0,1fr) auto"
                        badges={
                          <>
                            <TicketStatusBadge status={ticket.status} />
                            {isUrgentTicket(ticket) && <TicketPriorityBadge priority={ticket.priority} />}
                          </>
                        }
                        action={
                          <Link to={links.supportTicket(ticket.id)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                            {COMMON_TEXT.open}
                          </Link>
                        }
                      />
                    ))}
                  </div>
                )}
              </section>

              <Panel tone="info" title={TEXT.boundaryTitle}>
                {TEXT.boundaryText}
              </Panel>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
