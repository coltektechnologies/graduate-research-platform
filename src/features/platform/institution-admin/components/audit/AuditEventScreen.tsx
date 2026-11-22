import { AuditCategoryBadge, AuditEventView } from '@/shared/components/platform';
import { PageHeader, Panel, QueryView, SkeletonDetail } from '@/shared/components/ui';
import { TENANT_AUDIT_TEXT } from '@/features/platform/institution-admin/content/support';
import { useTenantAuditEvent } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = TENANT_AUDIT_TEXT;

export interface AuditEventScreenProps extends LinksProps {
  eventId: string;
}

/** One immutable institution audit event with its meaning. */
export function AuditEventScreen({ eventId, links }: AuditEventScreenProps) {
  const event = useTenantAuditEvent(eventId);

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
              <Panel tone="info" icon title={TEXT.meaningTitle} className="self-start">
                {TEXT.meaning[item.category]}
              </Panel>
            }
          />
        </div>
      )}
    </QueryView>
  );
}
