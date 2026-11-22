import { useState } from 'react';
import { INCIDENT_STATE_LABELS, PlatformStatusBanner, ServiceGrid } from '@/shared/components/platform';
import { buttonClasses, Card, CardHeader, ListRow, PageHeader, QueryView, Select, Skeleton, SkeletonCards, StatusBadge } from '@/shared/components/ui';
import type { Incident, IncidentState } from '@/shared/types/platform';
import { formatDateTime } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { useToast } from '@/shared/hooks/useToast';
import { HEALTH_TEXT, OV_COMMON } from '@/features/platform/operations/content';
import { useHealth } from '@/features/platform/operations/hooks';
import type { LinksProps } from '@/features/platform/operations/types';

const TEXT = HEALTH_TEXT;
const ALL = 'all';
const STATES = Object.keys(INCIDENT_STATE_LABELS) as IncidentState[];

interface IncidentListProps extends LinksProps {
  incidents: { incident: Incident; serviceName: string }[];
  state: IncidentState | typeof ALL;
}

function IncidentList({ incidents, state, links }: IncidentListProps) {
  const shown = incidents.filter(({ incident }) => state === ALL || incident.state === state);
  if (shown.length === 0) return <p className="type-caption text-fg-muted">{TEXT.incidentsEmpty}</p>;

  return (
    <div key={state} className="stagger flex flex-col gap-2.5">
      {shown.map(({ incident, serviceName }, index) => (
        <ListRow
          key={incident.id}
          to={links.incident(incident.id)}
          style={staggerStyle(index)}
          overline={incident.reference}
          title={incident.title}
          subtitle={TEXT.incidentMeta(serviceName, formatDateTime(incident.startedAt))}
          columns="minmax(0,3fr) auto auto"
          badges={<StatusBadge tone={incident.state === 'resolved' ? 'success' : 'warning'}>{INCIDENT_STATE_LABELS[incident.state]}</StatusBadge>}
          action={<span className={buttonClasses({ variant: 'secondary', size: 'sm' })}>{OV_COMMON.view}</span>}
        />
      ))}
    </div>
  );
}

/** Read-only service condition. */
export function HealthScreen({ links }: LinksProps) {
  const health = useHealth();
  const toast = useToast();
  const [state, setState] = useState<IncidentState | typeof ALL>(ALL);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <QueryView
        query={health}
        loading={
          <div className="flex flex-col gap-5">
            <Skeleton className="h-24 w-full rounded-md" />
            <SkeletonCards count={6} className="xl:grid-cols-2" />
          </div>
        }
      >
        {(data) => (
          <div className="flex flex-col gap-5">
            <PlatformStatusBanner
              services={data.services}
              refreshedAt={data.refreshedAt}
              refreshing={health.refreshing}
              onRefresh={() => {
                health.refetch();
                toast.info(TEXT.refreshed);
              }}
            />
            <ServiceGrid services={data.services} linkFor={(service) => (service.incidentId ? links.incident(service.incidentId) : undefined)} />
            <Card className="flex flex-col gap-4">
              <CardHeader
                className="mb-0"
                title={TEXT.incidentsTitle}
                actions={
                  <Select
                    aria-label={TEXT.incidentStatus}
                    size="md"
                    containerClassName="w-56"
                    options={[{ value: ALL, label: TEXT.allIncidentStatuses }, ...STATES.map((value) => ({ value, label: INCIDENT_STATE_LABELS[value] }))]}
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  />
                }
              />
              <IncidentList incidents={data.incidents} state={state} links={links} />
            </Card>
            <p className="type-caption text-fg-muted">{OV_COMMON.readOnlyText}</p>
          </div>
        )}
      </QueryView>
    </div>
  );
}
