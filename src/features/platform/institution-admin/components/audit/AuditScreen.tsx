import { AuditList } from '@/shared/components/platform';
import { EmptyState, PageHeader, Panel, QueryView, SkeletonList } from '@/shared/components/ui';
import { tenantNow } from '@/features/platform/institution-admin/api/supportApi';
import { TENANT_AUDIT_TEXT } from '@/features/platform/institution-admin/content/support';
import { useTenantAudit } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = TENANT_AUDIT_TEXT;

/** Immutable governance history for the institution, filtered by action, actor and date. */
export function AuditScreen({ links }: LinksProps) {
  const audit = useTenantAudit();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <QueryView
        query={audit}
        loading={<SkeletonList rows={5} />}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="audit" title={TEXT.emptyTitle} description={TEXT.emptyText} />}
      >
        {(events) => <AuditList events={events} linkFor={(event) => links.auditEvent(event.id)} now={tenantNow()} showTenant={false} />}
      </QueryView>
      <Panel size="sm">{TEXT.note}</Panel>
    </div>
  );
}
