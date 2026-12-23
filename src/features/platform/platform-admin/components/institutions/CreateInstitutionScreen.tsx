import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, buttonClasses, Card, ConfirmDialog, Input, PageHeader, Panel, Select } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDateRange, toDateInputValue } from '@/shared/utils/format';
import { createInstitution, isTenantKeyTaken } from '@/features/platform/platform-admin/api/institutionsApi';
import { platformNow } from '@/features/platform/platform-admin/api/security';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { CREATE_TEXT } from '@/features/platform/platform-admin/content/institutions';
import type { CreateInstitutionInput, LinksProps } from '@/features/platform/platform-admin/types';
import { isEmail } from '@/shared/utils/email';
import { APP_CONFIG } from '@/shared/config/app';

const TEXT = CREATE_TEXT;
const DAY_MS = 86_400_000;
const TENANT_KEY = /^[a-z0-9]{2,12}$/;
const DEFAULT_PILOT_DAYS = 30;
const DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])$/;
const REFERENCE = /^[\w./:-]+$/;

/** Timezone, country and setup defaults are not stored by the backend yet. */
const MOCK_ONLY = APP_CONFIG.useMocks;

const onDomain = (email: string, domain: string) => email.trim().toLowerCase().endsWith(`@${domain.trim().toLowerCase()}`);

const initialValues = (): CreateInstitutionInput => {
  const start = new Date(platformNow().getTime() + 5 * DAY_MS);
  return {
    name: '',
    shortName: '',
    tenantKey: '',
    lifecycle: 'pilot',
    pilotStart: toDateInputValue(start),
    pilotEnd: toDateInputValue(new Date(start.getTime() + DEFAULT_PILOT_DAYS * DAY_MS)),
    adminName: '',
    adminEmail: '',
    adminTitle: '',
    timezone: TEXT.timezoneOptions[0],
    country: TEXT.countryOptions[0],
    branding: TEXT.brandingOptions[0],
    baseline: TEXT.baselineOptions[0],
    officialDomain: '',
    officialContactEmail: '',
    approvalReference: '',
  };
};

type Errors = Partial<Record<keyof CreateInstitutionInput, string>>;

const validate = (values: CreateInstitutionInput): Errors => {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = TEXT.errors.required;
  if (!values.shortName.trim()) errors.shortName = TEXT.errors.required;
  if (!TENANT_KEY.test(values.tenantKey)) errors.tenantKey = TEXT.errors.tenantKey;
  else if (isTenantKeyTaken(values.tenantKey)) errors.tenantKey = TEXT.errors.tenantKeyTaken;
  if (!values.adminName.trim()) errors.adminName = TEXT.errors.required;
  if (!isEmail(values.adminEmail.trim())) errors.adminEmail = TEXT.errors.email;
  if (!DOMAIN.test(values.officialDomain.trim().toLowerCase())) errors.officialDomain = TEXT.errors.domain;
  if (!isEmail(values.officialContactEmail.trim())) errors.officialContactEmail = TEXT.errors.email;
  else if (!errors.officialDomain && !onDomain(values.officialContactEmail, values.officialDomain)) errors.officialContactEmail = TEXT.errors.onDomain(values.officialDomain.trim());
  if (!errors.adminEmail && !errors.officialDomain && !onDomain(values.adminEmail, values.officialDomain)) errors.adminEmail = TEXT.errors.onDomain(values.officialDomain.trim());
  if (!REFERENCE.test(values.approvalReference.trim())) errors.approvalReference = TEXT.errors.reference;
  if (values.lifecycle === 'pilot' && values.pilotEnd <= values.pilotStart) errors.pilotEnd = TEXT.errors.dates;
  return errors;
};

const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

/** Provision a new institution tenant and invite its first admin. */
export function CreateInstitutionScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const toast = useToast();
  const create = useMutation(createInstitution);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Errors>({});
  const [confirming, setConfirming] = useState(false);

  const set = <K extends keyof CreateInstitutionInput>(key: K, value: CreateInstitutionInput[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const onReview = (event: FormEvent) => {
    event.preventDefault();
    const next = validate(values);
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    setConfirming(true);
  };

  const onConfirm = async () => {
    const created = await create.mutate(user, values);
    setConfirming(false);
    toast.success(TEXT.created(created.shortName), TEXT.createdDetail);
    void navigate(links.onboarding(created.id));
  };

  const pilotWindow = values.lifecycle === 'pilot' ? formatDateRange(values.pilotStart, values.pilotEnd) : '';

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[{ label: COMMON_TEXT.institutions, to: links.institutions }, { label: TEXT.title }]}
        title={TEXT.title}
        description={TEXT.description}
      />
      <form noValidate onSubmit={onReview} className="flex flex-col gap-5">
        <Card padding="lg" className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
          <Input label={TEXT.fields.name} value={values.name} error={errors.name} onChange={(e) => set('name', e.target.value)} required />
          <Input label={TEXT.fields.shortName} value={values.shortName} error={errors.shortName} onChange={(e) => set('shortName', e.target.value)} required />
          <Input
            label={TEXT.fields.tenantKey}
            hint={TEXT.fields.tenantKeyHint}
            value={values.tenantKey}
            error={errors.tenantKey}
            onChange={(e) => set('tenantKey', e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
            required
          />
          <Select
            label={TEXT.fields.lifecycle}
            options={[
              { value: 'pilot', label: TEXT.lifecycleOptions.pilot },
              { value: 'active', label: TEXT.lifecycleOptions.active },
            ]}
            value={values.lifecycle}
            onChange={(e) => set('lifecycle', e.target.value)}
          />
          {values.lifecycle === 'pilot' && (
            <>
              <Input type="date" label={TEXT.fields.pilotStart} value={values.pilotStart} onChange={(e) => set('pilotStart', e.target.value)} containerClassName="animate-rise" />
              <Input type="date" label={TEXT.fields.pilotEnd} value={values.pilotEnd} error={errors.pilotEnd} onChange={(e) => set('pilotEnd', e.target.value)} containerClassName="animate-rise" />
            </>
          )}
          <Input
            label={TEXT.fields.officialDomain}
            hint={TEXT.fields.officialDomainHint}
            value={values.officialDomain}
            error={errors.officialDomain}
            onChange={(e) => set('officialDomain', e.target.value)}
            required
          />
          <Input
            type="email"
            label={TEXT.fields.officialContactEmail}
            leftIcon="mail"
            value={values.officialContactEmail}
            error={errors.officialContactEmail}
            onChange={(e) => set('officialContactEmail', e.target.value)}
            required
          />
          <Input label={TEXT.fields.adminName} value={values.adminName} error={errors.adminName} onChange={(e) => set('adminName', e.target.value)} required />
          <Input
            type="email"
            label={TEXT.fields.adminEmail}
            leftIcon="mail"
            value={values.adminEmail}
            error={errors.adminEmail}
            onChange={(e) => set('adminEmail', e.target.value)}
            required
          />
          <Input label={TEXT.fields.adminTitle} value={values.adminTitle} onChange={(e) => set('adminTitle', e.target.value)} />
          <Input
            label={TEXT.fields.approvalReference}
            hint={TEXT.fields.approvalReferenceHint}
            value={values.approvalReference}
            error={errors.approvalReference}
            onChange={(e) => set('approvalReference', e.target.value)}
            required
          />
          {MOCK_ONLY && (
            <>
              <Select label={TEXT.fields.timezone} options={toOptions(TEXT.timezoneOptions)} value={values.timezone} onChange={(e) => set('timezone', e.target.value)} />
              <Select label={TEXT.fields.country} options={toOptions(TEXT.countryOptions)} value={values.country} onChange={(e) => set('country', e.target.value)} />
              <Select label={TEXT.fields.branding} options={toOptions(TEXT.brandingOptions)} value={values.branding} onChange={(e) => set('branding', e.target.value)} />
              <Select label={TEXT.fields.baseline} options={toOptions(TEXT.baselineOptions)} value={values.baseline} onChange={(e) => set('baseline', e.target.value)} />
            </>
          )}
        </Card>

        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <Panel tone="info" size="sm" className="flex-1">
            {TEXT.note}
          </Panel>
          <div className="flex shrink-0 justify-end gap-2">
            <Link to={links.institutions} className={buttonClasses({ variant: 'secondary' })}>
              {COMMON_TEXT.cancel}
            </Link>
            <Button type="submit">{TEXT.review}</Button>
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void onConfirm()}
        tone="warning"
        title={TEXT.confirm.title}
        description={TEXT.confirm.description}
        summary={
          <>
            <span>{TEXT.confirm.summary(values.name, values.tenantKey)}</span>
            <span>{TEXT.confirm.lifecycle(TEXT.lifecycleOptions[values.lifecycle], pilotWindow)}</span>
            <span>{TEXT.confirm.admin(values.adminEmail)}</span>
          </>
        }
        confirmLabel={TEXT.confirm.action}
        pending={create.pending}
      />
    </div>
  );
}
