import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, buttonClasses, Card, ChoiceCard, ConfirmDialog, Input, PageHeader, Panel } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { PlatformRole } from '@/shared/types/platform';
import { inviteStaff, isStaffEmailTaken, type InviteStaffInput } from '@/features/platform/platform-admin/api/staffApi';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { INVITE_TEXT, PLATFORM_ROLE_DESCRIPTIONS, PLATFORM_ROLE_LABELS, STAFF_TEXT } from '@/features/platform/platform-admin/content/staff';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { PLATFORM_ROLE_ICONS } from './config';

const TEXT = INVITE_TEXT;
const ROLES = Object.keys(PLATFORM_ROLE_LABELS) as PlatformRole[];

/** Invite a new COLTEK operator with one platform role. */
export function InviteStaffScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const invite = useMutation(inviteStaff);
  const [values, setValues] = useState<InviteStaffInput>({ name: '', email: '', role: 'PLATFORM_SUPPORT' });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [confirming, setConfirming] = useState(false);

  const onReview = (event: FormEvent) => {
    event.preventDefault();
    const email = values.email.trim().toLowerCase();
    const next = {
      name: values.name.trim() ? undefined : TEXT.errors.name,
      email: !email.endsWith(`@${TEXT.emailDomain}`) ? TEXT.errors.email : isStaffEmailTaken(email) ? TEXT.errors.taken : undefined,
    };
    setErrors(next);
    if (next.name || next.email) return;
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
      <PageHeader breadcrumbs={[{ label: STAFF_TEXT.title, to: links.staff }, { label: TEXT.title }]} title={TEXT.title} description={TEXT.description} />
      <form noValidate onSubmit={onReview} className="flex flex-col gap-5">
        <Card padding="lg" className="grid animate-rise grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
          <Input label={TEXT.name} value={values.name} error={errors.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
          <Input
            type="email"
            leftIcon="mail"
            label={TEXT.email}
            hint={TEXT.emailHint}
            placeholder={`name@${TEXT.emailDomain}`}
            value={values.email}
            error={errors.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
          />
        </Card>
        <Card padding="lg" className="flex animate-rise flex-col gap-3">
          <p className="type-card-heading text-fg">{TEXT.role}</p>
          <div role="radiogroup" aria-label={TEXT.role} className="stagger grid grid-cols-1 gap-3 lg:grid-cols-3">
            {ROLES.map((role) => (
              <ChoiceCard
                key={role}
                icon={PLATFORM_ROLE_ICONS[role]}
                title={PLATFORM_ROLE_LABELS[role]}
                description={PLATFORM_ROLE_DESCRIPTIONS[role]}
                selected={values.role === role}
                onSelect={() => setValues({ ...values, role })}
              />
            ))}
          </div>
        </Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <Panel tone="info" size="sm" className="flex-1">
            {TEXT.note}
          </Panel>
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
            <span>{PLATFORM_ROLE_LABELS[values.role]}</span>
          </>
        }
        confirmLabel={TEXT.confirmAction}
        pending={invite.pending}
      />
    </div>
  );
}
