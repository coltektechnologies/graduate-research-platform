import { AuditCategoryBadge, AuditEventView } from '@/shared/components/platform';
import { PageHeader, Panel, QueryView, SkeletonDetail } from '@/shared/components/ui';
import { AUDIT_TEXT } from '@/features/platform/operations/content';
import { useAuditEvent } from '@/features/platform/operations/hooks';
import type { LinksProps } from '@/features/platform/operations/types';

const TEXT = AUDIT_TEXT;

export interface AuditEventScreenProps extends LinksProps {
  eventId: string;
}

/** One audit event summary. Private context is not shown. */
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
          <AuditEventView
            event={item}
            aside={
              <Panel tone="neutral" icon title={TEXT.restrictedTitle} className="self-start">
                {TEXT.restrictedText}
              </Panel>
            }
          />
        </div>
      )}
    </QueryView>
  );
}
