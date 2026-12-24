import { useRef } from 'react';
import { Button, Card, CardHeader, Input, Panel } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import type { TenantPolicy } from '@/shared/types/platform';
import { BRANDING_TEXT } from '@/features/platform/institution-admin/content/workflows';
import type { LinksProps } from '@/features/platform/institution-admin/types';
import { PolicyEditor } from './PolicyEditor';
import { isEmail } from '@/shared/utils/email';
import { APP_CONFIG } from '@/shared/config/app';

const TEXT = BRANDING_TEXT;

/** The backend stores the short name and contact email; other details show in preview only. */
const MOCK_ONLY = APP_CONFIG.useMocks;
type Branding = TenantPolicy['branding'];
type BrandingField = Exclude<keyof Branding, 'logoInitials' | 'logoUrl'>;
const LOGO_TYPES = 'image/png,image/svg+xml';

const IDENTITY_FIELDS: BrandingField[] = MOCK_ONLY ? ['displayName', 'shortName'] : ['shortName'];
const CONTACT_FIELDS: BrandingField[] = MOCK_ONLY ? ['graduateSchoolEmail', 'supportEmail', 'phone', 'address'] : ['supportEmail'];
const EMAIL_FIELDS: BrandingField[] = ['graduateSchoolEmail', 'supportEmail'];
const ALL_FIELDS = [...IDENTITY_FIELDS, ...CONTACT_FIELDS];

const fieldError = (field: BrandingField, value: string) => {
  if (value.trim() === '') return TEXT.required;
  if (EMAIL_FIELDS.includes(field) && !isEmail(value.trim())) return TEXT.invalidEmail;
  return undefined;
};

const describe = (saved: Branding, draft: Branding) => {
  const changes = ALL_FIELDS.filter((field) => saved[field] !== draft[field]).map((field) => `${TEXT[field]}: ${saved[field]} → ${draft[field]}`);
  if (saved.logoUrl !== draft.logoUrl) changes.push(TEXT.logoChange);
  return changes;
};

const validate = (draft: Branding) => ALL_FIELDS.map((field) => fieldError(field, draft[field])).find(Boolean) ?? null;

interface FieldsProps {
  fields: BrandingField[];
  draft: Branding;
  setDraft: (next: Branding) => void;
}

function Fields({ fields, draft, setDraft }: FieldsProps) {
  return (
    <>
      {fields.map((field) => (
        <Input
          key={field}
          label={!MOCK_ONLY && field === 'supportEmail' ? TEXT.officialEmail : TEXT[field]}
          hint={!MOCK_ONLY && field === 'supportEmail' ? TEXT.officialEmailHint : undefined}
          size="md"
          type={EMAIL_FIELDS.includes(field) ? 'email' : 'text'}
          value={draft[field]}
          error={fieldError(field, draft[field])}
          onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
        />
      ))}
    </>
  );
}

/** Institution identity and official contacts shown on institution-facing surfaces. */
export function BrandingScreen({ links }: LinksProps) {
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);

  return (
    <PolicyEditor links={links} section="branding" title={TEXT.title} description={TEXT.description} saveLabel={TEXT.save} describe={describe} validate={validate}>
      {({ draft, setDraft }) => (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="flex flex-col gap-4">
              <CardHeader className="mb-0" title={TEXT.brandingTitle} />
              <div className="flex items-center gap-4">
                <span
                  key={draft.logoUrl ?? draft.logoInitials}
                  className="animate-pop-in inline-flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary type-section text-primary-fg"
                >
                  {draft.logoUrl ? <img src={draft.logoUrl} alt={TEXT.logo} className="size-full object-contain" /> : draft.logoInitials}
                </span>
                {MOCK_ONLY ? (
                <div className="flex flex-col gap-1">
                  <Button variant="secondary" size="sm" leftIcon="upload" onClick={() => fileInput.current?.click()}>
                    {TEXT.replaceLogo}
                  </Button>
                  <p className="type-caption text-fg-muted">{TEXT.logoHint}</p>
                </div>
                ) : (
                  <p className="type-caption text-fg-muted">{TEXT.logoUnavailable}</p>
                )}
                <input
                  ref={fileInput}
                  type="file"
                  accept={LOGO_TYPES}
                  className="sr-only"
                  tabIndex={-1}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result !== 'string') return;
                      setDraft({ ...draft, logoUrl: reader.result });
                      toast.info(TEXT.logoReplaced);
                    };
                    reader.readAsDataURL(file);
                    e.target.value = '';
                  }}
                />
              </div>
              {!MOCK_ONLY && (
                <div className="flex flex-col gap-1">
                  <p className="type-label text-fg">{TEXT.displayName}</p>
                  <p className="type-body text-fg">{draft.displayName}</p>
                  <p className="type-caption text-fg-muted">{TEXT.displayNameNote}</p>
                </div>
              )}
              <Fields fields={IDENTITY_FIELDS} draft={draft} setDraft={setDraft} />
            </Card>
            <Card className="flex flex-col gap-4">
              <CardHeader className="mb-0" title={TEXT.contactsTitle} />
              <Fields fields={CONTACT_FIELDS} draft={draft} setDraft={setDraft} />
              {!MOCK_ONLY && <p className="type-caption text-fg-muted">{TEXT.contactsUnavailable}</p>}
            </Card>
          </div>
          <Panel tone="info" title={TEXT.whereTitle}>
            {TEXT.whereText}
          </Panel>
        </>
      )}
    </PolicyEditor>
  );
}
