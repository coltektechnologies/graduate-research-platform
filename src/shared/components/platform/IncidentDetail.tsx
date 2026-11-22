import type { ReactNode } from 'react';
import { Card, CardHeader, Panel, StatusBadge, Timeline } from '@/shared/components/ui';
import type { Incident } from '@/shared/types/platform';
import { formatTime } from '@/shared/utils/format';
import { INCIDENT_STATE_LABELS, PLATFORM_VIEW_TEXT } from './content';

const TEXT = PLATFORM_VIEW_TEXT.incident;

export interface IncidentDetailProps {
  incident: Incident;
  /** Extra content under the impact summary, such as an operator note. */
  footer?: ReactNode;
}

/** Impact banner, timeline and affected context for an incident. */
export function IncidentDetail({ incident, footer }: IncidentDetailProps) {
  const resolved = incident.state === 'resolved';

  return (
    <div className="flex flex-col gap-5">
      <Panel tone={resolved ? 'success' : 'warning'} title={`${incident.reference} · ${INCIDENT_STATE_LABELS[incident.state]}`} className="animate-rise">
        <div className="flex flex-col gap-1">
          <p className="type-card-heading text-fg">{incident.title}</p>
          <p>{TEXT.started(`${formatTime(incident.startedAt)} GMT`, incident.detection)}</p>
          <p className="type-caption">
            {incident.impact} · {TEXT.affected(incident.affectedInstitutions)}
          </p>
        </div>
      </Panel>

      <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader title={TEXT.timeline} />
          <Timeline
            items={incident.timeline.map((entry, index) => ({
              id: entry.id,
              time: formatTime(entry.at),
              title: entry.text,
              tone: index === incident.timeline.length - 1 ? (resolved ? 'success' : 'info') : 'neutral',
            }))}
          />
        </Card>
        <Card className="flex flex-col gap-4">
          <CardHeader className="mb-0" title={TEXT.context} />
          <p className="type-body text-fg">{incident.userImpact}</p>
          <ul className="flex flex-col gap-1 type-caption text-fg-muted">
            <li>{TEXT.institutions(incident.affectedInstitutions)}</li>
            <li>{TEXT.failed(incident.failedDeliveries)}</li>
            <li>{TEXT.tickets(incident.linkedTickets)}</li>
          </ul>
          <StatusBadge tone="success" dot>
            {TEXT.noDataLoss}
          </StatusBadge>
          <p className="type-caption text-fg-muted">{TEXT.diagnostics}</p>
        </Card>
      </div>
      {footer}
    </div>
  );
}
