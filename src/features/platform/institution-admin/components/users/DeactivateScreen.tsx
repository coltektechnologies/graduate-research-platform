import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, ConfirmDialog, ConflictDialog, EmptyState, PageHeader, Panel, QueryView, SkeletonDetail, StatusBadge, Textarea } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDate } from '@/shared/utils/format';
import { deactivateMember } from '@/features/platform/institution-admin/api/usersApi';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { DEACTIVATE_TEXT, MEMBERSHIP_TEXT, USERS_TEXT } from '@/features/platform/institution-admin/content/users';
import { useMembership } from '@/features/platform/institution-admin/hooks';
import type { LinksProps, MembershipView } from '@/features/platform/institution-admin/types';

const TEXT = DEACTIVATE_TEXT;

export interface DeactivateScreenProps extends LinksProps {
  membershipId: string;
}

function DeactivateForm({ member, links }: { member: MembershipView } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const deactivate = useMutation(deactivateMember);
  const { conflict, capture, clear } = useConflict();
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);

  const submit = async (version: number) => {
    try {
      await deactivate.mutate(user, member.id, reason.trim(), version);
      setConfirming(false);
      clear();
      toast.warning(TEXT.done(member.name));
      void navigate(links.membership(member.id));
    } catch (caught) {
      setConfirming(false);
      if (!capture(caught)) throw caught;
    }
  };

  return (
    <>
      <Card className="flex animate-rise flex-col gap-1">
        <p className="type-card-heading text-fg">{member.name}</p>
        <p className="type-caption text-fg-muted">{TEXT.activeSince(member.roles.map((role) => role.label).join(', '), formatDate(member.memberSince))}</p>
        <p className="type-caption text-fg-muted">{TEXT.preserved}</p>
      </Card>
      <Panel tone="danger" title={TEXT.impactTitle} icon className="animate-rise">
        <div className="flex flex-col gap-1">
          <p>{TEXT.impactText}</p>
          <p className="type-caption">{TEXT.impactNote}</p>
        </div>
      </Panel>
      <Card padding="lg" className="animate-rise">
        <Textarea label={TEXT.reason} placeholder={TEXT.reasonPlaceholder} value={reason} error={error} onChange={(e) => setReason(e.target.value)} />
      </Card>
      <div className="flex justify-end">
        <Button
          variant="danger"
          onClick={() => {
            if (!reason.trim()) {
              setError(TEXT.required);
              return;
            }
            setError(undefined);
            setConfirming(true);
          }}
        >
          {TEXT.submit}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void submit(member.version)}
        tone="danger"
        title={TEXT.confirmTitle}
        description={TEXT.confirmDescription}
        summary={TEXT.confirmSummary(reason.trim())}
        summaryTone="danger"
        confirmLabel={TEXT.confirmAction}
        confirmVariant="danger"
        pending={deactivate.pending}
      />
      <ConflictDialog text={IA_COMMON.conflict} conflict={conflict} onReview={clear} onRetry={() => void submit(member.version)} retrying={deactivate.pending} />
    </>
  );
}

/** End a membership without deleting the person or their history. */
export function DeactivateScreen({ membershipId, links }: DeactivateScreenProps) {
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
            actions={<StatusBadge tone="danger">{TEXT.badge}</StatusBadge>}
          />
          {member.email === user.email ? (
            <Panel tone="info">{MEMBERSHIP_TEXT.ownMembership}</Panel>
          ) : member.state === 'deactivated' ? (
            <EmptyState icon="userX" title={TEXT.alreadyDone} />
          ) : (
            <DeactivateForm member={member} links={links} />
          )}
        </div>
      )}
    </QueryView>
  );
}
