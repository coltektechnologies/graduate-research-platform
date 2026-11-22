import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, ConfirmDialog, ConflictDialog, PageHeader, Panel, QueryView, Select, SkeletonDetail, StatusBadge } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { PlatformStaff } from '@/shared/types/platform';
import { formatDateTime, joinMeta } from '@/shared/utils/format';
import { resetStaffMfa } from '@/features/platform/platform-admin/api/staffApi';
import { MFA_LABELS, MFA_RESET_TEXT, PLATFORM_ROLE_LABELS, STAFF_DETAIL_TEXT, STAFF_TEXT } from '@/features/platform/platform-admin/content/staff';
import { useStaffMember } from '@/features/platform/platform-admin/hooks';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { useSensitiveAction } from '../common/useSensitiveAction';

const TEXT = MFA_RESET_TEXT;

export interface StaffMfaScreenProps extends LinksProps {
  staffId: string;
}

function ResetForm({ member, links }: { member: PlatformStaff } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const reset = useMutation(resetStaffMfa);
  const sensitive = useSensitiveAction();
  const { conflict, capture, clear } = useConflict();
  const [reason, setReason] = useState<string>(TEXT.reasonOptions[0]);
  const [confirming, setConfirming] = useState(false);

  const submit = async (version: number) => {
    try {
      await reset.mutate(user, member.id, reason, version);
      clear();
      toast.success(TEXT.done(member.name), TEXT.doneDetail);
      void navigate(links.staffMember(member.id));
    } catch (error) {
      if (!capture(error)) throw error;
    }
  };

  return (
    <>
      <Card className="flex animate-rise flex-col gap-1">
        <p className="type-card-heading text-fg">{joinMeta(member.name, PLATFORM_ROLE_LABELS[member.role])}</p>
        <p className="type-caption text-fg-muted">
          {TEXT.state(MFA_LABELS[member.mfa], member.lastActiveAt ? formatDateTime(member.lastActiveAt) : STAFF_DETAIL_TEXT.never)}
        </p>
      </Card>
      {member.mfa === 'reset_pending' ? (
        <Panel tone="warning" icon>
          {TEXT.alreadyPending}
        </Panel>
      ) : (
        <>
          <Panel tone="danger" title={TEXT.impactTitle} icon className="animate-rise">
            {TEXT.impactText}
          </Panel>
          <Card className="flex animate-rise flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-1">
              <p className="type-card-heading text-fg">{TEXT.reauthTitle}</p>
              <p className="type-caption text-fg-muted">{TEXT.reauthText}</p>
            </div>
            <Select
              label={TEXT.reason}
              size="md"
              containerClassName="sm:max-w-xs"
              options={TEXT.reasonOptions.map((value) => ({ value, label: value }))}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </Card>
          <div className="flex justify-end">
            <Button variant="danger" leftIcon="reset" loading={reset.pending} onClick={() => setConfirming(true)}>
              {TEXT.submit}
            </Button>
          </div>
        </>
      )}
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          sensitive.run(() => void submit(member.version));
        }}
        tone="danger"
        title={TEXT.confirmTitle}
        description={TEXT.confirmDescription}
        summary={
          <>
            <span>{joinMeta(member.name, PLATFORM_ROLE_LABELS[member.role])}</span>
            <span>{`${TEXT.reason}: ${reason.toLowerCase()}`}</span>
          </>
        }
        summaryTone="danger"
        confirmLabel={TEXT.confirmAction}
        confirmVariant="danger"
      />
      {sensitive.dialog}
      <ConflictDialog text={COMMON_TEXT.conflict} conflict={conflict} onReview={clear} onRetry={() => void submit(member.version)} retrying={reset.pending} />
    </>
  );
}

/** Invalidate an operator's MFA so they enrol again. */
export function StaffMfaScreen({ staffId, links }: StaffMfaScreenProps) {
  const user = useCurrentUser();
  const staff = useStaffMember(staffId);

  return (
    <QueryView query={staff} loading={<SkeletonDetail />}>
      {(member) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: STAFF_TEXT.title, to: links.staff }, { label: member.name, to: links.staffMember(member.id) }, { label: TEXT.title }]}
            title={TEXT.title}
            description={TEXT.description}
            actions={<StatusBadge tone="danger">{TEXT.badge}</StatusBadge>}
          />
          {member.email === user.email ? <Panel tone="info">{STAFF_DETAIL_TEXT.ownAccount}</Panel> : <ResetForm member={member} links={links} />}
        </div>
      )}
    </QueryView>
  );
}
