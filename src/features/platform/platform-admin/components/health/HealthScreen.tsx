import { PlatformStatusBanner, ServiceGrid } from '@/shared/components/platform';
import { PageHeader, Panel, QueryView, Skeleton, SkeletonCards } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { HEALTH_TEXT } from '@/features/platform/platform-admin/content/operations';
import { useHealth } from '@/features/platform/platform-admin/hooks';
import type { LinksProps } from '@/features/platform/platform-admin/types';

const TEXT = HEALTH_TEXT;

/** Service status across the platform. */
export function HealthScreen({ links }: LinksProps) {
  const health = useHealth();
  const toast = useToast();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <QueryView
        query={health}
        loading={
          <div className="flex flex-col gap-5">
            <Skeleton className="h-24 w-full rounded-md" />
            <SkeletonCards count={6} className="xl:grid-cols-2" />
          </div>
        }
      >
        {(data) => (
          <div className="flex flex-col gap-5">
            <PlatformStatusBanner
              services={data.services}
              refreshedAt={data.refreshedAt}
              refreshing={health.refreshing}
              onRefresh={() => {
                health.refetch();
                toast.info(TEXT.refreshed);
              }}
            />
            <ServiceGrid services={data.services} linkFor={(service) => (service.incidentId ? links.incident(service.incidentId) : undefined)} />
            <Panel size="sm">{TEXT.note}</Panel>
          </div>
        )}
      </QueryView>
    </div>
  );
}
