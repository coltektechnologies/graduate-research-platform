import { ListRow, MetricCard, PageHeader, Panel, QueryView, SkeletonCards, SkeletonList, StatusBadge } from '@/shared/components/ui';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { staggerStyle } from '@/shared/utils/stagger';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { DASHBOARD_TEXT } from '@/features/platform/institution-admin/content/users';
import { useInstitutionDashboard } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = DASHBOARD_TEXT;

/** Tenant governance overview for the Institution Admin. */
export function DashboardScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const dashboard = useInstitutionDashboard();

  return (
    <div className="flex flex-col gap-6">
      {/* The header shows straight away, from the signed-in workspace, while the counts load. */}
      <PageHeader title={TEXT.title} description={TEXT.description(dashboard.data?.institutionName ?? user.context)} />
      <QueryView
      query={dashboard}
      loading={
        <div className="flex flex-col gap-6">
          <SkeletonCards />
          <SkeletonList rows={4} />
        </div>
      }
    >
      {(data) => {
        const attention = data.pendingInvites + data.pendingProfileChanges + data.pendingAccess + data.configGaps;
        const queues = [
          { id: 'invites', ...TEXT.queues.invites, count: data.pendingInvites, to: links.users },
          { id: 'profile', ...TEXT.queues.profile, count: data.pendingProfileChanges, to: links.profileChanges },
          { id: 'access', ...TEXT.queues.access, count: data.pendingAccess, to: links.supportAccess },
          { id: 'gaps', ...TEXT.queues.gaps, count: data.configGaps, to: links.programmes },
          { id: 'sensitive', ...TEXT.queues.sensitive, count: data.recentSensitive, to: links.audit },
        ];

        return (
          <div className="flex flex-col gap-6">
            {attention > 0 ? (
              <Panel tone="warning" title={TEXT.attentionTitle(attention)} className="animate-rise">
                {TEXT.attentionText}
              </Panel>
            ) : (
              <Panel tone="success" icon title={TEXT.allClear} className="animate-rise" />
            )}
            <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                style={staggerStyle(0)}
                label={TEXT.metrics.invites}
                value={data.pendingInvites}
                href={links.users}
                badge={data.invitesExpiringSoon > 0 ? <StatusBadge size="sm" tone="warning">{TEXT.metrics.invitesBadge(data.invitesExpiringSoon)}</StatusBadge> : undefined}
              />
              <MetricCard style={staggerStyle(1)} label={TEXT.metrics.profile} value={data.pendingProfileChanges} href={links.profileChanges} badge={<StatusBadge size="sm" tone="info">{TEXT.metrics.profileBadge}</StatusBadge>} />
              <MetricCard style={staggerStyle(2)} label={TEXT.metrics.access} value={data.pendingAccess} href={links.supportAccess} badge={<StatusBadge size="sm" tone="danger">{TEXT.metrics.accessBadge}</StatusBadge>} />
              <MetricCard style={staggerStyle(3)} label={TEXT.metrics.gaps} value={data.configGaps} href={links.programmes} badge={<StatusBadge size="sm" tone="warning">{TEXT.metrics.gapsBadge}</StatusBadge>} />
            </div>
            <section className="flex flex-col gap-3">
              <h2 className="type-section text-fg">{TEXT.queuesTitle}</h2>
              <div className="stagger flex flex-col gap-2.5">
                {queues.map((queue, index) => (
                  <ListRow
                    key={queue.id}
                    style={staggerStyle(index)}
                    to={queue.to}
                    title={queue.title}
                    columns="minmax(0,2fr) minmax(0,0.6fr) minmax(0,1fr) auto"
                    meta={[
                      <StatusBadge key="count" tone={queue.count > 0 ? 'info' : 'neutral'}>
                        {queue.count}
                      </StatusBadge>,
                      queue.area,
                    ]}
                    action={
                      <span className="inline-flex items-center gap-1 type-label text-primary">
                        {IA_COMMON.open}
                      </span>
                    }
                  />
                ))}
              </div>
            </section>
          </div>
        );
      }}
      </QueryView>
    </div>
  );
}
