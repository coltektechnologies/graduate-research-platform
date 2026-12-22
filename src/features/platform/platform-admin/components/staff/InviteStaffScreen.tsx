import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, buttonClasses, Card, ConfirmDialog, Input, PageHeader, Panel, Select, StatusBadge } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { PlatformRole } from '@/shared/types/platform';
import { inviteStaff, isStaffEmailTaken, type InviteStaffInput } from '@/features/platform/platform-admin/api/staffApi';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { INVITE_TEXT, PLATFORM_ROLE_DESCRIPTIONS, PLATFORM_ROLE_LABELS, STAFF_TEXT } from '@/features/platform/platform-admin/content/staff';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { APP_CONFIG } from '@/shared/config/app';
import { isAllowedEmail, isEmail } from '@/shared/utils/email';

/** Optional domain limit from the environment. Empty allows any provider. */
const STAFF_DOMAINS = APP_CONFIG.email.platformStaffDomains;

const TEXT = INVITE_TEXT;
const ROLES = Object.keys(PLATFORM_ROLE_LABELS) as PlatformRole[];
const ROLE_OPTIONS = ROLES.map((value) => ({ value, label: PLATFORM_ROLE_LABELS[value] }));
const EXPIRY_OPTIONS = TEXT.expiryOptions.map((hours) => ({ value: String(hours), label: TEXT.expiryLabel(hours) }));

const EMPTY: InviteStaffInput = { name: '', email: '', role: 'PLATFORM_SUPPORT', expiryHours: TEXT.defaultExpiry, welcomeNote: '', approvalReference: '', reason: '' };

/** Approval references allow letters, numbers and . / : - _ only. */
const REFERENCE = /^[\w./:-]+$/;

/** The backend sets its own invitation expiry and does not store a welcome note. */
const MOCK_ONLY = APP_CONFIG.useMocks;

/** Invite a new COLTEK operator with one platform role. */
export function InviteStaffScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const invite = useMutation(inviteStaff);
  const [values, setValues] = useState<InviteStaffInput>(EMPTY);
  const [errors, setErrors] = useState<{ name?: string; email?: string; approvalReference?: string; reason?: string }>({});
  const [confirming, setConfirming] = useState(false);

  const onReview = (event: FormEvent) => {
    event.preventDefault();
    const email = values.email.trim().toLowerCase();
    const next = {
      name: values.name.trim() ? undefined : TEXT.errors.name,
      email: !isEmail(email)
        ? TEXT.errors.email
        : !isAllowedEmail(email, STAFF_DOMAINS)
          ? TEXT.errors.domain(STAFF_DOMAINS.join(', '))
          : isStaffEmailTaken(email)
            ? TEXT.errors.taken
            : undefined,
      approvalReference: REFERENCE.test(values.approvalReference.trim()) ? undefined : TEXT.errors.reference,
      reason: values.reason.trim() ? undefined : TEXT.errors.reason,
    };
    setErrors(next);
    if (next.name || next.email || next.approvalReference || next.reason) return;
    setConfirming(true);
  };

  const onConfirm = async () => {
    const created = await invite.mutate(user, values);
    setConfirming(false);
    toast.success(TEXT.sent(created.name));
    void navigate(links.staffMember(created.id));
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[{ label: STAFF_TEXT.title, to: links.staff }, { label: TEXT.title }]}
        title={TEXT.title}
        description={TEXT.description}
        actions={<StatusBadge tone="neutral">{TEXT.badge}</StatusBadge>}
      />
      <form noValidate onSubmit={onReview} className="flex flex-col gap-5">
        <Card padding="lg" className="stagger grid animate-rise grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
          <Input
            type="email"
            label={TEXT.email}
            hint={STAFF_DOMAINS.length > 0 ? TEXT.emailHintDomains(STAFF_DOMAINS.join(', ')) : TEXT.emailHint}
            placeholder={TEXT.emailPlaceholder}
            value={values.email}
            error={errors.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
          />
          <Input label={TEXT.name} value={values.name} error={errors.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
          <Select label={TEXT.role} options={ROLE_OPTIONS} value={values.role} onChange={(e) => setValues({ ...values, role: e.target.value })} />
          {MOCK_ONLY && (
            <Select
              label={TEXT.expiry}
              options={EXPIRY_OPTIONS}
              value={String(values.expiryHours)}
              onChange={(e) => setValues({ ...values, expiryHours: Number(e.target.value) })}
            />
          )}
          <Input label={TEXT.mfa} value={TEXT.mfaValue} readOnly disabled />
          <Input
            label={TEXT.approvalReference}
            hint={TEXT.approvalReferenceHint}
            value={values.approvalReference}
            error={errors.approvalReference}
            onChange={(e) => setValues({ ...values, approvalReference: e.target.value })}
          />
          <Input
            label={TEXT.reason}
            placeholder={TEXT.reasonPlaceholder}
            value={values.reason}
            error={errors.reason}
            onChange={(e) => setValues({ ...values, reason: e.target.value })}
          />
          {MOCK_ONLY && (
            <Input
              label={TEXT.welcome}
              placeholder={TEXT.welcomePlaceholder}
              value={values.welcomeNote}
              onChange={(e) => setValues({ ...values, welcomeNote: e.target.value })}
            />
          )}
        </Card>
        <Panel key={values.role} tone="info" title={TEXT.leastPrivilege} className="animate-rise">
          {PLATFORM_ROLE_DESCRIPTIONS[values.role]}
        </Panel>
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <p className="flex-1 type-caption text-fg-muted">{TEXT.note}</p>
          <div className="flex shrink-0 justify-end gap-2">
            <Link to={links.staff} className={buttonClasses({ variant: 'secondary' })}>
              {COMMON_TEXT.cancel}
            </Link>
            <Button type="submit" leftIcon="send">
              {TEXT.submit}
            </Button>
          </div>
        </div>
      </form>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void onConfirm()}
        tone="info"
        icon="userCheck"
        title={TEXT.confirmTitle}
        description={TEXT.confirmDescription}
        summary={
          <>
            <span>{values.name}</span>
            <span>{values.email}</span>
            <span>{MOCK_ONLY ? `${PLATFORM_ROLE_LABELS[values.role]} · ${TEXT.expiryLabel(values.expiryHours)}` : PLATFORM_ROLE_LABELS[values.role]}</span>
          </>
        }
        confirmLabel={TEXT.confirmAction}
        pending={invite.pending}
      />
    </div>
  );
}
