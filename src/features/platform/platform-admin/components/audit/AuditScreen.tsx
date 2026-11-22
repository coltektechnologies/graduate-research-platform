import { AuditList } from '@/shared/components/platform';
import { EmptyState, PageHeader, Panel, QueryView, SkeletonList } from '@/shared/components/ui';
import { platformNow } from '@/features/platform/platform-admin/api/security';
import { AUDIT_TEXT } from '@/features/platform/platform-admin/content/operations';
import { usePlatformAudit } from '@/features/platform/platform-admin/hooks';
import type { LinksProps } from '@/features/platform/platform-admin/types';

const TEXT = AUDIT_TEXT;

/** Platform governance history filtered by action, actor, tenant and date. */
export function AuditScreen({ links }: LinksProps) {
  const audit = usePlatformAudit();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <QueryView
        query={audit}
        loading={<SkeletonList rows={6} />}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="audit" title={TEXT.emptyTitle} description={TEXT.emptyText} />}
      >
        {(events) => <AuditList events={events} linkFor={(event) => links.auditEvent(event.id)} now={platformNow()} />}
      </QueryView>
      <Panel size="sm">{TEXT.note}</Panel>
    </div>
  );
}
