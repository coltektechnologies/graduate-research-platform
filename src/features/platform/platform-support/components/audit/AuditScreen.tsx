import { AuditList } from '@/shared/components/platform';
import { EmptyState, PageHeader, Panel, QueryView, SkeletonList } from '@/shared/components/ui';
import { supportNow } from '@/features/platform/platform-support/api/supportApi';
import { AUDIT_TEXT } from '@/features/platform/platform-support/content';
import { useSupportAudit } from '@/features/platform/platform-support/hooks';
import type { LinksProps } from '@/features/platform/platform-support/types';

const TEXT = AUDIT_TEXT;

/** Support, access and session history across institutions. */
export function AuditScreen({ links }: LinksProps) {
  const audit = useSupportAudit();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <QueryView
        query={audit}
        loading={<SkeletonList rows={5} />}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="audit" title={TEXT.emptyTitle} description={TEXT.emptyText} />}
      >
        {(events) => <AuditList events={events} linkFor={(event) => links.auditEvent(event.id)} now={supportNow()} />}
      </QueryView>
      <Panel size="sm">{TEXT.note}</Panel>
    </div>
  );
}
