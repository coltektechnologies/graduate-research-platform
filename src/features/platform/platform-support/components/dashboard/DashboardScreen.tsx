import { Link } from 'react-router-dom';
import { AccessStatusBadge, TicketPriorityBadge, TicketStatusBadge } from '@/shared/components/platform';
import { buttonClasses, Card, CardHeader, EmptyState, ListRow, MetricCard, PageHeader, Panel, QueryView, SkeletonCards, SkeletonList, StatusBadge } from '@/shared/components/ui';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { formatTime } from '@/shared/utils/format';
import { isUrgentTicket } from '@/shared/utils/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { DASHBOARD_TEXT, PS_COMMON } from '@/features/platform/platform-support/content';
import { useSupportDashboard } from '@/features/platform/platform-support/hooks';
import type { LinksProps, SupportAccessView } from '@/features/platform/platform-support/types';

const TEXT = DASHBOARD_TEXT;

interface AccessListProps extends LinksProps {
  title: string;
  empty: string;
  items: SupportAccessView[];
  active?: boolean;
}

function AccessList({ title, empty, items, active = false, links }: AccessListProps) {
  return (
    <Card className={active && items.length > 0 ? 'border-success/20 bg-success-soft' : undefined}>
      <CardHeader title={title} />
      {items.length === 0 ? (
        <p className="type-caption text-fg-muted">{empty}</p>
      ) : (
        <ul className="stagger flex flex-col gap-2">
          {items.map((request, index) => (
            <li key={request.id} style={staggerStyle(index)}>
              <Link
                to={active ? links.session(request.id) : links.accessStatus(request.id)}
                className="flex items-center justify-between gap-3 rounded-sm border border-border bg-surface p-3 transition-[border-color,transform] duration-150 hover:-translate-y-px hover:border-border-strong"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="type-label text-fg">{`${request.institutionShortName} · ${request.reference}`}</span>
                  <span className="truncate type-caption text-fg-muted">{request.scope}</span>
                  <span className="type-caption text-fg-subtle">
                    {active && request.expiresAt ? TEXT.expires(formatTime(request.expiresAt)) : TEXT.requested(formatTime(request.requestedAt))}
                  </span>
                </div>
                <AccessStatusBadge status={request.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** Platform Support home: workload, access requests and live sessions. */
export function DashboardScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const dashboard = useSupportDashboard();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow={TEXT.title} title={TEXT.greeting(user.name)} description={TEXT.description} />
      <QueryView
        query={dashboard}
        loading={
          <div className="flex flex-col gap-6">
            <SkeletonCards />
            <SkeletonList />
          </div>
        }
      >
        {(data) => (
          <div className="flex flex-col gap-6">
            <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard style={staggerStyle(0)} icon="ticket" label={TEXT.metrics.mine} value={data.assignedToMe} href={links.queue} />
              <MetricCard style={staggerStyle(1)} icon="inbox" label={TEXT.metrics.unassigned} value={data.unassigned} href={links.queue} />
              <MetricCard style={staggerStyle(2)} icon="zap" label={TEXT.metrics.high} value={data.highPriority} href={links.queue} />
              <MetricCard
                style={staggerStyle(3)}
                icon="health"
                label={TEXT.metrics.services}
                value={data.degradedServices}
                href={links.health}
                badge={
                  <StatusBadge size="sm" tone={data.degradedServices > 0 ? 'warning' : 'success'} dot pulse={data.degradedServices > 0}>
                    {data.degradedServices > 0 ? TEXT.servicesBadge(data.degradedServices) : TEXT.servicesOk}
                  </StatusBadge>
                }
              />
            </div>
            <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-2">
              <AccessList title={TEXT.activeTitle} empty={TEXT.activeEmpty} items={data.activeSessions} active links={links} />
              <AccessList title={TEXT.pendingTitle} empty={TEXT.pendingEmpty} items={data.pendingAccess} links={links} />
            </div>
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="type-section text-fg">{TEXT.queueTitle}</h2>
                <Link to={links.queue} className="inline-flex items-center gap-1 type-label text-primary hover:underline">
                  {TEXT.openQueue}
                </Link>
              </div>
              {data.myQueue.length === 0 ? (
                <EmptyState icon="ticket" title={TEXT.queueEmpty} />
              ) : (
                <div className="stagger flex flex-col gap-2.5">
                  {data.myQueue.map((ticket, index) => (
                    <ListRow
                      key={ticket.id}
                      to={links.ticket(ticket.id)}
                      style={staggerStyle(index)}
                      overline={`${ticket.reference} · ${ticket.institutionShortName}`}
                      title={ticket.title}
                      subtitle={ticket.module}
                      columns="minmax(0,2.4fr) minmax(0,1fr) auto"
                      badges={
                        <>
                          <TicketStatusBadge status={ticket.status} />
                          {isUrgentTicket(ticket) && <TicketPriorityBadge priority={ticket.priority} />}
                        </>
                      }
                      action={<span className={buttonClasses({ variant: 'secondary', size: 'sm' })}>{PS_COMMON.open}</span>}
                    />
                  ))}
                </div>
              )}
            </section>
            <Panel tone="info" icon title={TEXT.boundaryTitle}>
              {TEXT.boundaryText}
            </Panel>
          </div>
        )}
      </QueryView>
    </div>
  );
}
