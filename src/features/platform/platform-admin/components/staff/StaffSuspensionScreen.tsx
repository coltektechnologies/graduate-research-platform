import { useState } from 'react';
import { Button, Card, CardHeader, ConfirmDialog, ConflictDialog, PageHeader, Panel, QueryView, SkeletonDetail, Textarea } from '@/shared/components/ui';
import { APP_CONFIG } from '@/shared/config/app';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { PlatformStaff } from '@/shared/types/platform';
import { formatDate, joinMeta } from '@/shared/utils/format';
import { reactivateStaff, suspendStaff } from '@/features/platform/platform-admin/api/staffApi';
import { PLATFORM_ROLE_LABELS, STAFF_DETAIL_TEXT, STAFF_SUSPENSION_TEXT, STAFF_TEXT } from '@/features/platform/platform-admin/content/staff';
import { useStaffMember } from '@/features/platform/platform-admin/hooks';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { StaffStateBadge } from '../common/badges';
import { useSensitiveAction } from '../common/useSensitiveAction';

const TEXT = STAFF_SUSPENSION_TEXT;

export interface StaffSuspensionScreenProps extends LinksProps {
  staffId: string;
}

function SuspensionForm({ member }: { member: PlatformStaff }) {
  const user = useCurrentUser();
  const toast = useToast();
  const suspend = useMutation(suspendStaff);
  const reactivate = useMutation(reactivateStaff);
  const sensitive = useSensitiveAction();
  const { conflict, capture, clear } = useConflict();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const suspended = member.state === 'suspended';
  const pending = suspend.pending || reactivate.pending;
  const copy = suspended ? TEXT.confirmReactivate : TEXT.confirmSuspend;

  const apply = async (version: number) => {
    try {
      if (suspended) {
        await reactivate.mutate(user, member.id, note.trim(), version);
        toast.success(TEXT.reactivated(member.name));
      } else {
        await suspend.mutate(user, member.id, note.trim(), version);
        toast.warning(TEXT.suspended(member.name));
      }
      setNote('');
      clear();
    } catch (caught) {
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
        <Panel tone="warning" title={joinMeta(member.name, PLATFORM_ROLE_LABELS[member.role])} icon className="animate-rise">
          <div className="flex flex-col gap-1">
            <p className="type-body-medium text-fg">{TEXT.summary(formatDate(member.suspension.at), member.suspension.reason)}</p>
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
        onConfirm={() => {
          setConfirming(false);
          sensitive.run(() => void apply(member.version));
        }}
        tone={suspended ? 'info' : 'danger'}
        title={copy.title}
        description={copy.description}
        summary={joinMeta(member.name, PLATFORM_ROLE_LABELS[member.role], APP_CONFIG.operator)}
        confirmLabel={copy.action}
        confirmVariant={suspended ? 'primary' : 'danger'}
      />
      {sensitive.dialog}
      <ConflictDialog text={COMMON_TEXT.conflict} conflict={conflict} onReview={clear} onRetry={() => void apply(member.version)} retrying={pending} />
    </>
  );
}

/** Suspend or reactivate a platform account. */
export function StaffSuspensionScreen({ staffId, links }: StaffSuspensionScreenProps) {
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
            actions={<StaffStateBadge state={member.state} />}
          />
          {member.email === user.email ? <Panel tone="info">{STAFF_DETAIL_TEXT.ownAccount}</Panel> : <SuspensionForm member={member} />}
          <Panel size="sm">{TEXT.note}</Panel>
        </div>
      )}
    </QueryView>
  );
}
