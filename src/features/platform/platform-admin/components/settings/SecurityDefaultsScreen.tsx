import { useState, type ReactNode } from 'react';
import { Button, Card, CardHeader, ConfirmDialog, ConflictDialog, PageHeader, Panel, QueryView, Select, SkeletonCards, StatusBadge } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { PlatformSettings } from '@/shared/types/platform';
import { cn } from '@/shared/utils/cn';
import { saveSettings } from '@/features/platform/platform-admin/api/operationsApi';
import { DEFAULT_OPTIONS, DEFAULTS_TEXT, SETTINGS_TEXT } from '@/features/platform/platform-admin/content/operations';
import { useSettings } from '@/features/platform/platform-admin/hooks';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { USE_MOCKS } from '@/features/platform/live/request';
import { useSensitiveAction } from '../common/useSensitiveAction';

const TEXT = DEFAULTS_TEXT;
const V = TEXT.values;

/** One label/value row. Shows a select when the value is editable. */
function SettingRow({ label, children, locked = false }: { label: string; children: ReactNode; locked?: boolean }) {
  return (
    <div className="grid grid-cols-1 items-center gap-2 border-t border-border py-3 first:border-t-0 first:pt-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <dt className="type-caption text-fg-muted">{label}</dt>
      <dd className={cn('type-body-medium text-fg', locked && 'flex flex-wrap items-center gap-2')}>
        {children}
        {locked && (
          <StatusBadge size="sm" tone="neutral">
            {TEXT.locked}
          </StatusBadge>
        )}
      </dd>
    </div>
  );
}

const describeChanges = (before: PlatformSettings, after: PlatformSettings): string[] => {
  const rows: [string, string, string][] = [
    [TEXT.fields.reauth, TEXT.minutes(before.security.reauthWindowMinutes), TEXT.minutes(after.security.reauthWindowMinutes)],
    [TEXT.fields.inviteExpiry, TEXT.hours(before.security.staffInviteExpiryHours), TEXT.hours(after.security.staffInviteExpiryHours)],
    [
      TEXT.fields.suspension,
      before.security.suspensionBehaviour === 'end_sessions' ? V.endSessions : V.keepSessions,
      after.security.suspensionBehaviour === 'end_sessions' ? V.endSessions : V.keepSessions,
    ],
    [TEXT.fields.maxDuration, TEXT.hours(before.supportElevation.maxDurationHours), TEXT.hours(after.supportElevation.maxDurationHours)],
    [
      TEXT.fields.extension,
      before.supportElevation.extension === 'new_request' ? V.newRequest : V.extendInPlace,
      after.supportElevation.extension === 'new_request' ? V.newRequest : V.extendInPlace,
    ],
  ];
  return rows.filter(([, from, to]) => from !== to).map(([label, from, to]) => TEXT.change(label, from, to));
};

function DefaultsForm({ settings }: { settings: PlatformSettings }) {
  const user = useCurrentUser();
  const toast = useToast();
  const save = useMutation(saveSettings);
  const sensitive = useSensitiveAction();
  const { conflict, capture, clear } = useConflict();
  const [draft, setDraft] = useState(settings);
  const [confirming, setConfirming] = useState(false);
  const changes = describeChanges(settings, draft);

  const setSecurity = (patch: Partial<PlatformSettings['security']>) => setDraft({ ...draft, security: { ...draft.security, ...patch } });
  const setElevation = (patch: Partial<PlatformSettings['supportElevation']>) =>
    setDraft({ ...draft, supportElevation: { ...draft.supportElevation, ...patch } });

  const submit = async (version: number) => {
    try {
      await save.mutate(user, draft, changes, version);
      clear();
      toast.success(TEXT.saved);
    } catch (error) {
      if (!capture(error)) throw error;
    }
  };

  return (
    <>
      <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title={TEXT.security} />
          <dl>
            <SettingRow label={TEXT.fields.platformMfa} locked>
              {V.required}
            </SettingRow>
            <SettingRow label={TEXT.fields.reauth}>
              <Select
                aria-label={TEXT.fields.reauth}
                size="sm"
                options={DEFAULT_OPTIONS.reauthMinutes.map((value) => ({ value: String(value), label: TEXT.minutes(value) }))}
                value={String(draft.security.reauthWindowMinutes)}
                onChange={(e) => setSecurity({ reauthWindowMinutes: Number(e.target.value) })}
              />
            </SettingRow>
            <SettingRow label={TEXT.fields.inviteExpiry}>
              <Select
                aria-label={TEXT.fields.inviteExpiry}
                size="sm"
                options={DEFAULT_OPTIONS.inviteHours.map((value) => ({ value: String(value), label: TEXT.hours(value) }))}
                value={String(draft.security.staffInviteExpiryHours)}
                onChange={(e) => setSecurity({ staffInviteExpiryHours: Number(e.target.value) })}
              />
            </SettingRow>
            <SettingRow label={TEXT.fields.suspension}>
              <Select
                aria-label={TEXT.fields.suspension}
                size="sm"
                options={[
                  { value: 'end_sessions', label: V.endSessions },
                  { value: 'keep_sessions', label: V.keepSessions },
                ]}
                value={draft.security.suspensionBehaviour}
                onChange={(e) => setSecurity({ suspensionBehaviour: e.target.value })}
              />
            </SettingRow>
          </dl>
        </Card>
        <Card className="border-info/20 bg-info-soft">
          <CardHeader title={<span className="text-info">{TEXT.elevation}</span>} />
          <dl>
            <SettingRow label={TEXT.fields.standing} locked>
              {V.notPermitted}
            </SettingRow>
            <SettingRow label={TEXT.fields.approval} locked>
              {V.required}
            </SettingRow>
            <SettingRow label={TEXT.fields.maxDuration}>
              <Select
                aria-label={TEXT.fields.maxDuration}
                size="sm"
                options={DEFAULT_OPTIONS.maxDurationHours.map((value) => ({ value: String(value), label: TEXT.hours(value) }))}
                value={String(draft.supportElevation.maxDurationHours)}
                onChange={(e) => setElevation({ maxDurationHours: Number(e.target.value) })}
              />
            </SettingRow>
            <SettingRow label={TEXT.fields.extension}>
              <Select
                aria-label={TEXT.fields.extension}
                size="sm"
                options={[
                  { value: 'new_request', label: V.newRequest },
                  { value: 'extend_in_place', label: V.extendInPlace },
                ]}
                value={draft.supportElevation.extension}
                onChange={(e) => setElevation({ extension: e.target.value })}
              />
            </SettingRow>
            <SettingRow label={TEXT.fields.attribution} locked>
              {V.actualAccount}
            </SettingRow>
          </dl>
        </Card>
      </div>
      <Card className="animate-rise">
        <CardHeader title={TEXT.routing} />
        <p className="type-body text-fg">{TEXT.routingText}</p>
        <p className="mt-3 type-caption text-fg-muted">{TEXT.routingContact(settings.operatorContacts.supportEmail)}</p>
      </Card>
      <div className="flex flex-col items-end gap-2">
        {changes.length === 0 && <p className="type-caption text-fg-muted">{TEXT.noChanges}</p>}
        <Button disabled={changes.length === 0} loading={save.pending} onClick={() => setConfirming(true)}>
          {TEXT.review}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          sensitive.run(() => void submit(settings.version));
        }}
        title={TEXT.confirmTitle}
        description={TEXT.confirmDescription}
        summary={changes.map((line) => (
          <span key={line}>{line}</span>
        ))}
        summaryTone="info"
        confirmLabel={TEXT.confirmAction}
      />
      {sensitive.dialog}
      <ConflictDialog text={COMMON_TEXT.conflict} conflict={conflict} onReview={clear} onRetry={() => void submit(settings.version)} retrying={save.pending} />
    </>
  );
}

/** Platform guardrails for operators and support elevation. */
export function SecurityDefaultsScreen({ links }: LinksProps) {
  const settings = useSettings();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[{ label: SETTINGS_TEXT.title, to: links.settings }, { label: TEXT.title }]}
        title={TEXT.title}
        description={TEXT.description}
        actions={<StatusBadge tone="info">{TEXT.badge}</StatusBadge>}
      />
      {USE_MOCKS ? (
        <QueryView query={settings} loading={<SkeletonCards count={2} className="xl:grid-cols-2" />}>
          {(data) => <DefaultsForm key={data.version} settings={data} />}
        </QueryView>
      ) : (
        // The backend keeps these guardrails fixed and only exposes the pilot warning window (Settings).
        <Panel tone="warning" size="sm" title={TEXT.unavailableTitle}>
          {TEXT.unavailableText}
        </Panel>
      )}
      <Panel size="sm">{SETTINGS_TEXT.note}</Panel>
    </div>
  );
}
