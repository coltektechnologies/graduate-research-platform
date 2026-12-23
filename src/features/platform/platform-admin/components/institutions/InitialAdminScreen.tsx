import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, CardHeader, ConfirmDialog, ConflictDialog, Input, PageHeader, Panel, QueryView, Select, SkeletonDetail, StatusBadge, Textarea } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDate, joinMeta } from '@/shared/utils/format';
import { minutesBetween } from '@/shared/utils/platform';
import { replaceAdmin, resendAdminInvite } from '@/features/platform/platform-admin/api/institutionsApi';
import { platformNow } from '@/features/platform/platform-admin/api/security';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { ADMIN_TEXT } from '@/features/platform/platform-admin/content/institutions';
import { useInstitution } from '@/features/platform/platform-admin/hooks';
import type { InstitutionView, LinksProps, ReplaceAdminInput } from '@/features/platform/platform-admin/types';
import { isEmail } from '@/shared/utils/email';

const TEXT = ADMIN_TEXT;
const EMPTY: ReplaceAdminInput = { name: '', email: '', title: '', reason: '', reasonCode: 'nominee_changed', approvalReference: '' };
const REFERENCE = /^[\w./:-]+$/;
type ReasonCode = NonNullable<ReplaceAdminInput['reasonCode']>;
const REASON_OPTIONS = (Object.keys(TEXT.reasonCodes) as ReasonCode[]).map((value) => ({ value, label: TEXT.reasonCodes[value] }));
const STATE_TONES = { invited: 'warning', active: 'success', expired: 'danger' } as const;

export interface InitialAdminScreenProps extends LinksProps {
  institutionId: string;
}

function AdminForm({ institution, links }: { institution: InstitutionView } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const resend = useMutation(resendAdminInvite);
  const replace = useMutation(replaceAdmin);
  const { conflict, capture, clear } = useConflict();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<ReplaceAdminInput>>({});
  const [confirming, setConfirming] = useState(false);
  const admin = institution.primaryAdmin;
  const active = admin.state === 'active';
  const hoursLeft = admin.expiresAt ? Math.ceil(minutesBetween(platformNow(), admin.expiresAt) / 60) : 0;

  const onResend = async () => {
    await resend.mutate(user, institution.id);
    toast.success(TEXT.resent, TEXT.resentDetail(admin.email));
  };

  const onReview = (event: FormEvent) => {
    event.preventDefault();
    const next = {
      name: values.name.trim() ? undefined : TEXT.errors.name,
      email: !isEmail(values.email.trim())
        ? TEXT.errors.email
        : values.email.trim().toLowerCase() === admin.email
          ? TEXT.errors.same
          : undefined,
      reason: values.reason.trim() ? undefined : TEXT.errors.reason,
      approvalReference: REFERENCE.test(values.approvalReference?.trim() ?? '') ? undefined : TEXT.errors.reference,
    };
    setErrors(next);
    if (next.name || next.email || next.reason || next.approvalReference) return;
    setConfirming(true);
  };

  const submit = async (version: number) => {
    try {
      await replace.mutate(user, institution.id, values, version);
      setConfirming(false);
      clear();
      toast.success(TEXT.replaced, TEXT.replacedDetail(values.email));
      void navigate(links.institution(institution.id));
    } catch (error) {
      setConfirming(false);
      if (!capture(error)) throw error;
    }
  };

  return (
    <>
      <Card className="flex animate-rise flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="type-card-heading text-fg">{active ? TEXT.currentActiveTitle : TEXT.currentTitle}</p>
          <p className="type-body text-fg">{joinMeta(admin.name, admin.email)}</p>
          <StatusBadge tone={STATE_TONES[admin.state]} dot>
            {active && admin.activatedAt ? TEXT.activeSince(formatDate(admin.activatedAt)) : TEXT.invitedExpires(hoursLeft)}
          </StatusBadge>
        </div>
        {!active && (
          <Button variant="secondary" leftIcon="send" loading={resend.pending} onClick={() => void onResend()}>
            {TEXT.resend}
          </Button>
        )}
      </Card>

      <form noValidate onSubmit={onReview} className="flex flex-col gap-5">
        <Card padding="lg" className="flex animate-rise flex-col gap-5">
          <CardHeader className="mb-0" title={active ? TEXT.replaceActiveTitle : TEXT.replaceTitle} description={active ? TEXT.replaceActiveText : TEXT.replaceText} />
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
            <Input label={TEXT.fields.name} value={values.name} error={errors.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
            <Input type="email" leftIcon="mail" label={TEXT.fields.email} value={values.email} error={errors.email} onChange={(e) => setValues({ ...values, email: e.target.value })} />
            <Input label={TEXT.fields.role} value={TEXT.fields.roleValue} readOnly />
            <Input label={TEXT.fields.title} value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} />
            <Select
              label={TEXT.fields.reasonCode}
              options={REASON_OPTIONS}
              value={values.reasonCode}
              onChange={(e) => setValues({ ...values, reasonCode: e.target.value })}
            />
            <Input
              label={TEXT.fields.approvalReference}
              value={values.approvalReference}
              error={errors.approvalReference}
              onChange={(e) => setValues({ ...values, approvalReference: e.target.value })}
            />
            <Textarea
              containerClassName="md:col-span-2"
              label={TEXT.fields.reason}
              placeholder={TEXT.fields.reasonPlaceholder}
              value={values.reason}
              error={errors.reason}
              onChange={(e) => setValues({ ...values, reason: e.target.value })}
            />
          </div>
        </Card>
        <Panel tone="info" size="sm">
          {TEXT.boundary}
        </Panel>
        <div className="flex justify-end">
          <Button type="submit">{TEXT.confirm}</Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void submit(institution.version)}
        title={TEXT.confirmTitle}
        description={TEXT.confirmDescription}
        summary={
          <>
            <span>{joinMeta(admin.name, admin.email)}</span>
            <span>→ {joinMeta(values.name, values.email)}</span>
          </>
        }
        confirmLabel={TEXT.confirm}
        pending={replace.pending}
      />
      <ConflictDialog
        text={COMMON_TEXT.conflict}
        conflict={conflict}
        onReview={clear}
        onRetry={() => void submit(institution.version)}
        retrying={replace.pending}
      />
    </>
  );
}

/** Resend or replace the first institution administrator. */
export function InitialAdminScreen({ institutionId, links }: InitialAdminScreenProps) {
  const institution = useInstitution(institutionId);

  return (
    <QueryView query={institution} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[
              { label: COMMON_TEXT.institutions, to: links.institutions },
              { label: item.shortName, to: links.institution(item.id) },
              { label: TEXT.title },
            ]}
            title={TEXT.title}
            description={TEXT.subtitle(item.name)}
            actions={<StatusBadge tone={STATE_TONES[item.primaryAdmin.state]}>{TEXT.states[item.primaryAdmin.state]}</StatusBadge>}
          />
          <AdminForm institution={item} links={links} />
        </div>
      )}
    </QueryView>
  );
}
