import { useState } from 'react';
import { Button, Card, CardHeader, ConfirmDialog, ConflictDialog, EmptyState, PageHeader, Panel, QueryView, SkeletonDetail, Textarea, Timeline } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDate, joinMeta } from '@/shared/utils/format';
import { reactivateMember, suspendMember } from '@/features/platform/institution-admin/api/usersApi';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { MEMBERSHIP_TEXT, SUSPENSION_TEXT, USERS_TEXT } from '@/features/platform/institution-admin/content/users';
import { useMembership } from '@/features/platform/institution-admin/hooks';
import type { LinksProps, MembershipView } from '@/features/platform/institution-admin/types';
import { MembershipStateBadge } from '../common/badges';

const TEXT = SUSPENSION_TEXT;

export interface MembershipSuspensionScreenProps extends LinksProps {
  membershipId: string;
}

function SuspensionForm({ member }: { member: MembershipView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const suspend = useMutation(suspendMember);
  const reactivate = useMutation(reactivateMember);
  const { conflict, capture, clear } = useConflict();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const suspended = member.state === 'suspended';
  const pending = suspend.pending || reactivate.pending;
  const copy = suspended ? TEXT.confirmReactivate : TEXT.confirmSuspend;
  const roleText = member.roles.map((role) => role.label).join(', ');

  const apply = async (version: number) => {
    try {
      if (suspended) {
        await reactivate.mutate(user, member.id, note.trim(), version);
        toast.success(TEXT.reactivated(member.name));
      } else {
        await suspend.mutate(user, member.id, note.trim(), version);
        toast.warning(TEXT.suspended(member.name));
      }
      setConfirming(false);
      setNote('');
      clear();
    } catch (caught) {
      setConfirming(false);
      if (!capture(caught)) throw caught;
    }
  };

  const onReview = () => {
    if (!note.trim()) {
      setError(TEXT.required);
      return;
    }
    setError(undefined);
    setConfirming(true);
  };

  return (
    <>
      {suspended && member.suspension && (
        <Panel tone="warning" title={joinMeta(member.name, roleText)} className="animate-rise">
          <div className="flex flex-col gap-1">
            <p className="type-body-medium text-fg">{TEXT.summary(formatDate(member.suspension.at), member.suspension.by, member.suspension.reason)}</p>
            <p className="type-caption">{TEXT.effect}</p>
          </div>
        </Panel>
      )}
      <Card padding="lg" className="flex animate-rise flex-col gap-4">
        <CardHeader className="mb-0" title={suspended ? TEXT.reactivateTitle : TEXT.suspendTitle} description={suspended ? TEXT.reactivateText : TEXT.suspendText} />
        <div className="flex flex-col gap-3 md:flex-row md:items-start">
          <Textarea
            containerClassName="flex-1"
            rows={2}
            aria-label={suspended ? TEXT.reactivateTitle : TEXT.suspendTitle}
            placeholder={suspended ? TEXT.resolutionPlaceholder : TEXT.reasonPlaceholder}
            value={note}
            error={error}
            onChange={(e) => setNote(e.target.value)}
          />
          <Button variant={suspended ? 'primary' : 'danger'} className="md:mt-1" loading={pending} onClick={onReview}>
            {suspended ? TEXT.reactivate : TEXT.suspend}
          </Button>
        </div>
      </Card>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void apply(member.version)}
        tone={suspended ? 'info' : 'warning'}
        title={copy.title}
        description={copy.description}
        summary={joinMeta(member.name, roleText, user.context)}
        confirmLabel={copy.action}
        confirmVariant={suspended ? 'primary' : 'danger'}
        pending={pending}
      />
      <ConflictDialog text={IA_COMMON.conflict} conflict={conflict} onReview={clear} onRetry={() => void apply(member.version)} retrying={pending} />
    </>
  );
}

/** Suspend or reactivate a membership while keeping its history. */
export function MembershipSuspensionScreen({ membershipId, links }: MembershipSuspensionScreenProps) {
  const user = useCurrentUser();
  const membership = useMembership(membershipId);

  return (
    <QueryView query={membership} loading={<SkeletonDetail />}>
      {(member) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: USERS_TEXT.title, to: links.users }, { label: member.name, to: links.membership(member.id) }, { label: TEXT.title }]}
            title={TEXT.title}
            description={TEXT.description}
            actions={<MembershipStateBadge state={member.state} />}
          />
          {member.email === user.email ? (
            <Panel tone="info">{MEMBERSHIP_TEXT.ownMembership}</Panel>
          ) : member.state === 'active' || member.state === 'suspended' ? (
            <SuspensionForm member={member} />
          ) : (
            <EmptyState icon="ban" title={TEXT.notApplicable} />
          )}
          <Card className="animate-rise">
            <CardHeader title={TEXT.historyTitle} />
            <Timeline items={[...member.history.slice(0, 5).map((entry) => ({ id: entry.id, time: formatDate(entry.at), title: entry.text })), { id: 'since', time: formatDate(member.memberSince), title: MEMBERSHIP_TEXT.since }]} />
          </Card>
        </div>
      )}
    </QueryView>
  );
}
