import { IncidentDetail, ServiceStateBadge } from '@/shared/components/platform';
import { PageHeader, QueryView, SkeletonDetail } from '@/shared/components/ui';
import { HEALTH_TEXT } from '@/features/platform/operations/content';
import { useIncident } from '@/features/platform/operations/hooks';
import type { LinksProps } from '@/features/platform/operations/types';
import { ReadOnlyNotice } from '@/features/platform/operations/components/common/ReadOnlyNotice';

const TEXT = HEALTH_TEXT;

export interface IncidentScreenProps extends LinksProps {
  incidentId: string;
}

/** Read-only incident with its update timeline. */
export function IncidentScreen({ incidentId, links }: IncidentScreenProps) {
  const incident = useIncident(incidentId);

  return (
    <QueryView query={incident} loading={<SkeletonDetail />}>
      {({ incident: item, service }) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: TEXT.incidentBreadcrumb, to: links.health }, { label: item.reference }]}
            title={service.name}
            description={TEXT.incidentDescription}
            actions={
              <>
                <ServiceStateBadge state={service.state} />
                <ReadOnlyNotice />
              </>
            }
          />
          <IncidentDetail incident={item} />
        </div>
      )}
    </QueryView>
  );
}
