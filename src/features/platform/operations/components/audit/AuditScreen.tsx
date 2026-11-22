import { AuditList } from '@/shared/components/platform';
import { EmptyState, PageHeader, Panel, QueryView, SkeletonList } from '@/shared/components/ui';
import { operationsNow } from '@/features/platform/operations/api/operationsApi';
import { AUDIT_TEXT } from '@/features/platform/operations/content';
import { useAudit } from '@/features/platform/operations/hooks';
import type { LinksProps } from '@/features/platform/operations/types';

const TEXT = AUDIT_TEXT;

/** Read-only operational event summaries. */
export function AuditScreen({ links }: LinksProps) {
  const audit = useAudit();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <QueryView
        query={audit}
        loading={<SkeletonList rows={6} />}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="audit" title={TEXT.emptyTitle} description={TEXT.emptyText} />}
      >
        {(events) => <AuditList events={events} linkFor={(event) => links.auditEvent(event.id)} now={operationsNow()} />}
      </QueryView>
      <Panel size="sm">{TEXT.note}</Panel>
    </div>
  );
}
