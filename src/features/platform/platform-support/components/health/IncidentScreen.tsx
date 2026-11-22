import { Link } from 'react-router-dom';
import { IncidentDetail, ServiceStateBadge } from '@/shared/components/platform';
import { Card, CardHeader, PageHeader, QueryView, SkeletonDetail } from '@/shared/components/ui';
import { staggerStyle } from '@/shared/utils/stagger';
import { HEALTH_TEXT } from '@/features/platform/platform-support/content';
import { useIncident } from '@/features/platform/platform-support/hooks';
import type { LinksProps } from '@/features/platform/platform-support/types';

const TEXT = HEALTH_TEXT;

export interface IncidentScreenProps extends LinksProps {
  incidentId: string;
}

/** One incident with its timeline and the tickets linked to it. */
export function IncidentScreen({ incidentId, links }: IncidentScreenProps) {
  const incident = useIncident(incidentId);

  return (
    <QueryView query={incident} loading={<SkeletonDetail />}>
      {({ incident: item, service, relatedTickets }) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: TEXT.incidentBreadcrumb, to: links.health }, { label: item.reference }]}
            title={service.name}
            description={TEXT.incidentDescription}
            actions={<ServiceStateBadge state={service.state} />}
          />
          <IncidentDetail
            incident={item}
            footer={
              <Card className="animate-rise">
                <CardHeader title={TEXT.relatedTitle} />
                {relatedTickets.length === 0 ? (
                  <p className="type-caption text-fg-muted">{TEXT.relatedEmpty}</p>
                ) : (
                  <ul className="stagger flex flex-col gap-2">
                    {relatedTickets.map((ticket, index) => (
                      <li key={ticket.id} style={staggerStyle(index)}>
                        <Link to={links.ticket(ticket.id)} className="type-body-medium text-primary hover:underline">
                          {`${ticket.reference} · ${ticket.title}`}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            }
          />
        </div>
      )}
    </QueryView>
  );
}
