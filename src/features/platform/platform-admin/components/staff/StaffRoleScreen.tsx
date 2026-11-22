import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, CardHeader, ConfirmDialog, ConflictDialog, PageHeader, Panel, QueryView, Select, SkeletonDetail, StatusBadge, Textarea } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { PlatformRole, PlatformStaff } from '@/shared/types/platform';
import { changeStaffRole } from '@/features/platform/platform-admin/api/staffApi';
import { PLATFORM_ROLE_DESCRIPTIONS, PLATFORM_ROLE_LABELS, ROLE_CHANGE_TEXT, ROLE_IMPACT, STAFF_DETAIL_TEXT, STAFF_TEXT } from '@/features/platform/platform-admin/content/staff';
import { useStaffMember } from '@/features/platform/platform-admin/hooks';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { PlatformRoleBadge } from '../common/badges';
import { useSensitiveAction } from '../common/useSensitiveAction';

const TEXT = ROLE_CHANGE_TEXT;
const ROLES = Object.keys(PLATFORM_ROLE_LABELS) as PlatformRole[];

export interface StaffRoleScreenProps extends LinksProps {
  staffId: string;
}

function RoleForm({ member, links }: { member: PlatformStaff } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const change = useMutation(changeStaffRole);
  const sensitive = useSensitiveAction();
  const { conflict, capture, clear } = useConflict();
  const [role, setRole] = useState<PlatformRole>(() => ROLES.find((item) => item !== member.role) ?? member.role);
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<{ role?: string; reason?: string }>({});
  const [confirming, setConfirming] = useState(false);

  const submit = async (version: number) => {
    try {
      await change.mutate(user, member.id, role, reason.trim(), version);
      clear();
      toast.success(TEXT.done(member.name, PLATFORM_ROLE_LABELS[role]));
      void navigate(links.staffMember(member.id));
    } catch (error) {
      if (!capture(error)) throw error;
    }
  };

  const onReview = () => {
    const next = { role: role === member.role ? TEXT.sameRole : undefined, reason: reason.trim() ? undefined : TEXT.reasonRequired };
    setErrors(next);
    if (next.role || next.reason) return;
    setConfirming(true);
  };

  return (
    <>
      <Card className="flex animate-rise flex-col gap-3">
        <CardHeader className="mb-0" title={TEXT.current} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <PlatformRoleBadge role={member.role} />
          <p className="type-caption text-fg-muted">{PLATFORM_ROLE_DESCRIPTIONS[member.role]}</p>
        </div>
      </Card>
      <Card padding="lg" className="flex animate-rise flex-col gap-5">
        <CardHeader className="mb-0" title={TEXT.next} />
        <Select
          label={TEXT.next}
          options={ROLES.map((value) => ({ value, label: PLATFORM_ROLE_LABELS[value] }))}
          value={role}
          error={errors.role}
          onChange={(e) => setRole(e.target.value)}
          containerClassName="sm:max-w-sm"
        />
        <div key={role} className="flex animate-rise flex-col gap-1">
          <p className="type-label text-fg">{TEXT.impact}</p>
          <p className="type-caption text-fg-muted">{ROLE_IMPACT[role]}</p>
        </div>
        <Textarea label={TEXT.reason} placeholder={TEXT.reasonPlaceholder} value={reason} error={errors.reason} onChange={(e) => setReason(e.target.value)} />
      </Card>
      <div className="flex justify-end">
        <Button onClick={onReview} loading={change.pending}>
          {TEXT.review}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          sensitive.run(() => void submit(member.version));
        }}
        title={TEXT.confirmTitle}
        description={TEXT.confirmDescription}
        summary={
          <>
            <span>{member.name}</span>
            <span>{`${PLATFORM_ROLE_LABELS[member.role]} → ${PLATFORM_ROLE_LABELS[role]}`}</span>
          </>
        }
        confirmLabel={TEXT.confirmAction}
      />
      {sensitive.dialog}
      <ConflictDialog text={COMMON_TEXT.conflict} conflict={conflict} onReview={clear} onRetry={() => void submit(member.version)} retrying={change.pending} />
    </>
  );
}

/** Change an operator's platform role. */
export function StaffRoleScreen({ staffId, links }: StaffRoleScreenProps) {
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
            actions={<StatusBadge tone="warning">{TEXT.badge}</StatusBadge>}
          />
          {member.email === user.email ? (
            <Panel tone="info">{STAFF_DETAIL_TEXT.ownAccount}</Panel>
          ) : (
            <RoleForm member={member} links={links} />
          )}
        </div>
      )}
    </QueryView>
  );
}
