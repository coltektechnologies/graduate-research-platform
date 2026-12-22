import { Link } from 'react-router-dom';
import { Button, buttonClasses, Card, CardHeader, DescriptionList, PageHeader, Panel, QueryView, SkeletonDetail, StatusBadge, Timeline } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDate } from '@/shared/utils/format';
import { resendInvitation } from '@/features/platform/institution-admin/api/usersApi';
import { MEMBERSHIP_STATE_LABELS } from '@/features/platform/institution-admin/content/common';
import { MEMBERSHIP_TEXT, USERS_TEXT } from '@/features/platform/institution-admin/content/users';
import { useMembership } from '@/features/platform/institution-admin/hooks';
import type { LinksProps, MembershipView } from '@/features/platform/institution-admin/types';
import { MembershipStateBadge } from '../common/badges';
import { APP_CONFIG } from '@/shared/config/app';

/** The backend has no resend; the admin sends a new invitation instead. */
const CAN_RESEND = APP_CONFIG.useMocks;

const TEXT = MEMBERSHIP_TEXT;

export interface MembershipScreenProps extends LinksProps {
  membershipId: string;
}

function Controls({ member, links }: { member: MembershipView } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const resend = useMutation(resendInvitation);

  if (member.email === user.email) return <Panel size="sm" tone="info">{TEXT.ownMembership}</Panel>;
  if (member.state === 'deactivated' && member.deactivation) {
    return <Panel size="sm">{TEXT.deactivatedNote(formatDate(member.deactivation.at), member.deactivation.reason)}</Panel>;
  }

  return (
    <div className="flex flex-col gap-2 sm:max-w-xs">
      {member.state === 'invited' && CAN_RESEND && (
        <Button
          variant="secondary"
          leftIcon="send"
          loading={resend.pending}
          onClick={async () => {
            await resend.mutate(user, member.id);
            toast.success(TEXT.resent);
          }}
        >
          {TEXT.resend}
        </Button>
      )}
      {(member.state === 'active' || member.state === 'suspended') && (
        <Link to={links.membershipSuspension(member.id)} className={buttonClasses({ variant: 'secondary', fullWidth: true })}>
          {member.state === 'suspended' ? TEXT.reactivate : TEXT.suspend}
        </Link>
      )}
      <Link to={links.membershipDeactivation(member.id)} className={buttonClasses({ variant: 'danger', fullWidth: true })}>
        {TEXT.deactivate}
      </Link>
    </div>
  );
}

/** One membership with its roles, controls and history. */
export function MembershipScreen({ membershipId, links }: MembershipScreenProps) {
  const user = useCurrentUser();
  const membership = useMembership(membershipId);

  return (
    <QueryView query={membership} loading={<SkeletonDetail />}>
      {(member) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: USERS_TEXT.title, to: links.users }, { label: member.name }]}
            title={member.name}
            description={TEXT.subtitle(user.context)}
            actions={<MembershipStateBadge state={member.state} />}
          />
          <Card className="animate-rise">
            <DescriptionList
              items={[
                { label: TEXT.email, value: member.email },
                { label: TEXT.since, value: member.memberSince ? formatDate(member.memberSince) : '' },
                { label: TEXT.unit, value: member.unit },
                {
                  label: TEXT.state,
                  value:
                    member.state === 'invited' && member.invitationExpiresAt
                      ? TEXT.invitedNote(formatDate(member.invitationExpiresAt))
                      : MEMBERSHIP_STATE_LABELS[member.state],
                },
              ].filter((row) => row.value !== '')}
            />
          </Card>
          <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <Card className="flex flex-col gap-4">
              <CardHeader className="mb-0" title={TEXT.rolesTitle} />
              <div className="flex flex-wrap gap-2">
                {member.roles.map((role) => (
                  <StatusBadge key={role.id} tone="info">
                    {role.label}
                  </StatusBadge>
                ))}
              </div>
              {member.scope && <p className="type-body text-fg">{TEXT.scope(member.scope)}</p>}
              {member.rolesGrantedAt && <p className="type-caption text-fg-muted">{TEXT.rolesGranted(formatDate(member.rolesGrantedAt))}</p>}
              {member.state !== 'deactivated' && member.email !== user.email && (
                <Link to={links.membershipRoles(member.id)} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'mt-auto self-start' })}>
                  {TEXT.manageRoles}
                </Link>
              )}
            </Card>
            <Card className="flex flex-col gap-4">
              <CardHeader className="mb-0" title={TEXT.controlsTitle} />
              <Controls member={member} links={links} />
              <p className="type-caption text-fg-muted">{TEXT.controlsNote}</p>
            </Card>
          </div>
          <Card className="animate-rise">
            <CardHeader title={TEXT.historyTitle} />
            {member.history.length > 0 ? (
              <Timeline items={member.history.slice(0, 6).map((entry) => ({ id: entry.id, time: formatDate(entry.at), title: entry.text }))} />
            ) : (
              <p className="type-caption text-fg-muted">{TEXT.noHistory}</p>
            )}
          </Card>
        </div>
      )}
    </QueryView>
  );
}
