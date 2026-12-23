import type { ReactNode } from 'react';
import { Card, DescriptionList, Panel, StatusBadge, toneForStatus } from '@/shared/components/ui';
import type { AuditEvent } from '@/shared/types/platform';
import { formatDateTime } from '@/shared/utils/format';
import { AUDIT_CATEGORY_LABELS, PLATFORM_VIEW_TEXT } from './content';

const TEXT = PLATFORM_VIEW_TEXT.audit;

export function AuditCategoryBadge({ event }: { event: Pick<AuditEvent, 'category'> }) {
  return (
    <StatusBadge tone={toneForStatus(event.category)} size="sm">
      {AUDIT_CATEGORY_LABELS[event.category]}
    </StatusBadge>
  );
}

export interface AuditEventViewProps {
  event: AuditEvent;
  /** Side panel, e.g. role-specific meaning of the event. */
  aside?: ReactNode;
}

/** Details of one immutable audit event. */
export function AuditEventView({ event, aside }: AuditEventViewProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card padding="lg" className={aside ? undefined : 'lg:col-span-2'}>
          <DescriptionList
            items={[
              { label: TEXT.fields.actor, value: event.actorName },
              { label: TEXT.fields.role, value: event.actorRole },
              { label: TEXT.fields.timestamp, value: formatDateTime(event.at) },
              { label: TEXT.fields.institution, value: event.institutionName ?? '—' },
              { label: TEXT.fields.action, value: event.action },
              { label: TEXT.fields.target, value: event.targetLabel },
              { label: TEXT.fields.reason, value: event.reason ?? '—' },
              { label: TEXT.fields.result, value: event.summary || event.result },
            ].filter((row) => row.value !== '')}
          />
        </Card>
        {aside}
      </div>
      <Panel title={TEXT.context} className="animate-rise">
        <div className="flex flex-col gap-1">
          {event.context.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <p className="type-caption">{TEXT.immutable}</p>
        </div>
      </Panel>
    </div>
  );
}
