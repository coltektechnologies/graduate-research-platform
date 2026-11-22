import { AuditCategoryBadge, AuditEventView } from '@/shared/components/platform';
import { PageHeader, QueryView, SkeletonDetail } from '@/shared/components/ui';
import { AUDIT_TEXT } from '@/features/platform/platform-support/content';
import { useAuditEvent } from '@/features/platform/platform-support/hooks';
import type { LinksProps } from '@/features/platform/platform-support/types';

const TEXT = AUDIT_TEXT;

export interface AuditEventScreenProps extends LinksProps {
  eventId: string;
}

/** One immutable support audit event. */
export function AuditEventScreen({ eventId, links }: AuditEventScreenProps) {
  const event = useAuditEvent(eventId);

  return (
    <QueryView query={event} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: TEXT.title, to: links.audit }, { label: item.reference }]}
            eyebrow={TEXT.eventTitle(item.reference)}
            title={item.action}
            description={TEXT.eventDescription}
            actions={<AuditCategoryBadge event={item} />}
          />
          <AuditEventView event={item} />
        </div>
      )}
    </QueryView>
  );
}
