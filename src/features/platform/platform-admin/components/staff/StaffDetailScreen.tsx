import { Link } from 'react-router-dom';
import { buttonClasses, Card, CardHeader, DescriptionList, PageHeader, Panel, QueryView, SkeletonDetail, Timeline } from '@/shared/components/ui';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { formatDate, formatDateTime, formatTime, joinMeta } from '@/shared/utils/format';
import { MFA_LABELS, PLATFORM_ROLE_LABELS, STAFF_DETAIL_TEXT, STAFF_STATE_LABELS, STAFF_TEXT } from '@/features/platform/platform-admin/content/staff';
import { useStaffMember } from '@/features/platform/platform-admin/hooks';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { StaffStateBadge } from '../common/badges';

const TEXT = STAFF_DETAIL_TEXT;

export interface StaffDetailScreenProps extends LinksProps {
  staffId: string;
}

/** One operator account with its security controls and recent activity. */
export function StaffDetailScreen({ staffId, links }: StaffDetailScreenProps) {
  const user = useCurrentUser();
  const staff = useStaffMember(staffId);

  return (
    <QueryView query={staff} loading={<SkeletonDetail />}>
      {(member) => {
        const self = member.email === user.email;
        return (
          <div className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={[{ label: STAFF_TEXT.title, to: links.staff }, { label: member.name }]}
              title={member.name}
              description={TEXT.subtitle(PLATFORM_ROLE_LABELS[member.role])}
              actions={<StaffStateBadge state={member.state} />}
            />
            <Card className="animate-rise">
              <DescriptionList
                items={[
                  { label: TEXT.workEmail, value: member.email },
                  { label: TEXT.role, value: PLATFORM_ROLE_LABELS[member.role] },
                  { label: TEXT.state, value: STAFF_STATE_LABELS[member.state] },
                  { label: TEXT.mfa, value: MFA_LABELS[member.mfa] },
                  { label: TEXT.lastAccess, value: member.lastActiveAt ? formatDateTime(member.lastActiveAt) : TEXT.never },
                  { label: TEXT.createdBy, value: member.createdAt ? joinMeta(member.createdBy, formatDate(member.createdAt)) : '' },
                ].filter((row) => row.value !== '')}
              />
            </Card>
            <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card className="flex flex-col gap-4">
                <CardHeader className="mb-0" title={TEXT.controls} />
                {self ? (
                  <Panel size="sm" tone="info">
                    {TEXT.ownAccount}
                  </Panel>
                ) : (
                  <div className="flex flex-col gap-2 sm:max-w-xs">
                    <Link to={links.staffRole(member.id)} className={buttonClasses({ variant: 'secondary', fullWidth: true })}>
                      {TEXT.changeRole}
                    </Link>
                    <Link
                      to={links.staffSuspension(member.id)}
                      className={buttonClasses({ variant: member.state === 'suspended' ? 'secondary' : 'danger', fullWidth: true })}
                    >
                      {member.state === 'suspended' ? TEXT.reactivate : TEXT.suspend}
                    </Link>
                    <Link to={links.staffMfa(member.id)} className={buttonClasses({ variant: 'secondary', fullWidth: true })}>
                      {TEXT.resetMfa}
                    </Link>
                  </div>
                )}
                <p className="type-caption text-fg-muted">{TEXT.controlsNote}</p>
              </Card>
              <Card className="flex flex-col gap-4">
                <CardHeader className="mb-0" title={TEXT.activityTitle} />
                {member.activity.length > 0 ? (
                  <Timeline items={member.activity.slice(0, 6).map((entry) => ({ id: entry.id, time: formatTime(entry.at), title: entry.text, detail: formatDate(entry.at) }))} />
                ) : (
                  <p className="type-caption text-fg-muted">{TEXT.noActivity}</p>
                )}
              </Card>
            </div>
            <Panel size="sm">{TEXT.attribution}</Panel>
          </div>
        );
      }}
    </QueryView>
  );
}
