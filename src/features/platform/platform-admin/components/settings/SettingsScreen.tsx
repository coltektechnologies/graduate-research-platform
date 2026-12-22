import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { IconName } from '@/shared/components/icons';
import { Button, Card, ConflictDialog, Dialog, IconTile, Input, PageHeader, Panel, QueryView, SkeletonCards } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { PlatformSettings } from '@/shared/types/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { saveSettings } from '@/features/platform/platform-admin/api/operationsApi';
import { SETTINGS_TEXT } from '@/features/platform/platform-admin/content/operations';
import { useSettings } from '@/features/platform/platform-admin/hooks';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { useSensitiveAction } from '../common/useSensitiveAction';
import { isEmail } from '@/shared/utils/email';
import { APP_CONFIG } from '@/shared/config/app';

/** The backend stores only the pilot warning window, so other settings show in preview only. */
const MOCK_ONLY = APP_CONFIG.useMocks;

const TEXT = SETTINGS_TEXT;
type DialogKind = 'contacts' | 'system' | null;
type CardKey = keyof typeof TEXT.cards;

const CARD_ICONS: Record<CardKey, IconName> = { security: 'shield', support: 'support', contacts: 'mail', system: 'sliders' };

/** Edit form for operator contacts or system behaviour, shown in a dialog. */
function SettingsDialog({ kind, settings, onClose }: { kind: DialogKind; settings: PlatformSettings; onClose: () => void }) {
  const user = useCurrentUser();
  const toast = useToast();
  const save = useMutation(saveSettings);
  const sensitive = useSensitiveAction();
  const { conflict, capture, clear } = useConflict();
  const [contacts, setContacts] = useState(settings.operatorContacts);
  const [system, setSystem] = useState({
    pilotReminderDays: String(settings.systemBehaviour.pilotReminderDays),
    invitationExpiryHours: String(settings.systemBehaviour.invitationExpiryHours),
  });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const submit = async (version: number) => {
    const next: PlatformSettings =
      kind === 'contacts'
        ? { ...settings, operatorContacts: contacts }
        : { ...settings, systemBehaviour: { pilotReminderDays: Number(system.pilotReminderDays), invitationExpiryHours: Number(system.invitationExpiryHours) } };
    const title = kind === 'contacts' ? TEXT.contacts.title : TEXT.system.title;
    try {
      await save.mutate(user, next, [title], version);
      clear();
      toast.success(TEXT.saved);
      onClose();
    } catch (error) {
      if (!capture(error)) throw error;
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const positive = (value: string) => (/^\d+$/.test(value) && Number(value) > 0 ? undefined : TEXT.invalidNumber);
    const next =
      kind === 'contacts'
        ? {
            supportEmail: isEmail(contacts.supportEmail) ? undefined : TEXT.invalidEmail,
            securityEmail: isEmail(contacts.securityEmail) ? undefined : TEXT.invalidEmail,
          }
        : { pilotReminderDays: positive(system.pilotReminderDays), invitationExpiryHours: MOCK_ONLY ? positive(system.invitationExpiryHours) : undefined };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    sensitive.run(() => void submit(settings.version));
  };

  const copy = kind === 'system' ? TEXT.system : TEXT.contacts;

  return (
    <>
      <Dialog
        open={kind !== null}
        onClose={onClose}
        title={copy.title}
        description={copy.description}
        footer={
          <>
            <Button variant="secondary" onClick={onClose} disabled={save.pending}>
              {TEXT.cancel}
            </Button>
            <Button type="submit" form="settings-form" loading={save.pending}>
              {TEXT.save}
            </Button>
          </>
        }
      >
        <form id="settings-form" noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          {kind === 'contacts' ? (
            <>
              <Input type="email" label={TEXT.contacts.supportEmail} value={contacts.supportEmail} error={errors.supportEmail} onChange={(e) => setContacts({ ...contacts, supportEmail: e.target.value })} />
              <Input type="email" label={TEXT.contacts.securityEmail} value={contacts.securityEmail} error={errors.securityEmail} onChange={(e) => setContacts({ ...contacts, securityEmail: e.target.value })} />
              <Input label={TEXT.contacts.hours} value={contacts.escalationHours} onChange={(e) => setContacts({ ...contacts, escalationHours: e.target.value })} />
            </>
          ) : (
            <>
              <Input inputMode="numeric" label={TEXT.system.pilotReminder} value={system.pilotReminderDays} error={errors.pilotReminderDays} onChange={(e) => setSystem({ ...system, pilotReminderDays: e.target.value })} />
              {MOCK_ONLY && (
                <Input inputMode="numeric" label={TEXT.system.invitationExpiry} value={system.invitationExpiryHours} error={errors.invitationExpiryHours} onChange={(e) => setSystem({ ...system, invitationExpiryHours: e.target.value })} />
              )}
            </>
          )}
        </form>
      </Dialog>
      {sensitive.dialog}
      <ConflictDialog text={COMMON_TEXT.conflict} conflict={conflict} onReview={clear} onRetry={() => void submit(settings.version)} retrying={save.pending} />
    </>
  );
}

/** Entry point for platform-wide defaults. */
export function SettingsScreen({ links }: LinksProps) {
  const settings = useSettings();
  const [dialog, setDialog] = useState<DialogKind>(null);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <QueryView query={settings} loading={<SkeletonCards count={4} className="xl:grid-cols-2" />}>
        {(data) => (
          <div className="flex flex-col gap-5">
            <div className="stagger grid grid-cols-1 gap-4 md:grid-cols-2">
              {(Object.keys(TEXT.cards) as CardKey[]).filter((key) => MOCK_ONLY || key === 'system').map((key, index) => {
                const card = TEXT.cards[key];
                const opensPage = key === 'security' || key === 'support';
                const body = (
                  <>
                    <IconTile icon={CARD_ICONS[key]} size="sm" />
                    <div className="flex flex-1 flex-col gap-1">
                      <p className="type-card-heading text-fg">{card.title}</p>
                      <p className="type-caption text-fg-muted">{card.text}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 self-end type-label text-primary">
                      {TEXT.open}
                    </span>
                  </>
                );
                return (
                  <Card key={key} style={staggerStyle(index)} interactive className="p-0">
                    {opensPage ? (
                      <Link to={links.securityDefaults} className="flex h-full items-start gap-3 p-5">
                        {body}
                      </Link>
                    ) : (
                      <button type="button" onClick={() => setDialog(key)} className="flex h-full w-full items-start gap-3 p-5 text-left">
                        {body}
                      </button>
                    )}
                  </Card>
                );
              })}
            </div>
            <Panel tone="info" title={TEXT.ownershipTitle}>
              {TEXT.ownershipText}
            </Panel>
            <Panel size="sm">{TEXT.note}</Panel>
            <SettingsDialog key={`${dialog ?? 'none'}-${data.version}`} kind={dialog} settings={data} onClose={() => setDialog(null)} />
          </div>
        )}
      </QueryView>
    </div>
  );
}
