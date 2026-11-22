import { useState } from 'react';
import { AccessStatusBadge, SessionCountdown } from '@/shared/components/platform';
import { Button, Card, CardHeader, ConfirmDialog, DescriptionList, PageHeader, Panel, QueryView, SkeletonDetail, Textarea, Timeline } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDateTime, formatTime } from '@/shared/utils/format';
import { revokeAccess, tenantClock, type AccessRequestDetail } from '@/features/platform/institution-admin/api/supportApi';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { ACCESS_HUB_TEXT, SESSION_TEXT, SUPPORT_INBOX_TEXT } from '@/features/platform/institution-admin/content/support';
import { useAccessRequest } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = SESSION_TEXT;

export interface SupportSessionScreenProps extends LinksProps {
  requestId: string;
}

function RevokeAction({ session }: { session: AccessRequestDetail }) {
  const user = useCurrentUser();
  const toast = useToast();
  const revoke = useMutation(revokeAccess);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    if (!reason.trim()) {
      setError(TEXT.reasonRequired);
      return;
    }
    await revoke.mutate(user, session.id, reason.trim());
    toast.success(TEXT.revoked);
    setOpen(false);
  };

  return (
    <>
      <Button variant="danger" leftIcon="shieldOff" onClick={() => setOpen(true)}>
        {TEXT.revoke}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void confirm()}
        pending={revoke.pending}
        tone="danger"
        icon="shieldOff"
        title={TEXT.revokeTitle}
        description={TEXT.revokeText}
        summary={`${session.requesterName} · ${session.scope}`}
        confirmLabel={TEXT.revokeConfirm}
        confirmVariant="danger"
        cancelLabel={IA_COMMON.cancel}
      >
        <Textarea label={TEXT.reasonLabel} rows={3} value={reason} error={error} onChange={(e) => setReason(e.target.value)} />
      </ConfirmDialog>
    </>
  );
}

/** Live view of an approved support session with countdown, activity and revoke. */
export function SupportSessionScreen({ requestId, links }: SupportSessionScreenProps) {
  const session = useAccessRequest(requestId);

  return (
    <QueryView query={session} loading={<SkeletonDetail />}>
      {(item) => {
        const active = item.status === 'active';
        return (
          <div className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={[
                { label: SUPPORT_INBOX_TEXT.title, to: links.support },
                { label: ACCESS_HUB_TEXT.title, to: links.supportAccess },
                { label: item.reference },
              ]}
              title={TEXT.title}
              description={TEXT.subtitle(item.requesterName, item.reference)}
              actions={<AccessStatusBadge status={item.status} />}
            />
            {!active && (
              <Panel tone="neutral" icon className="animate-rise">
                {TEXT.notActive}
              </Panel>
            )}
            <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              {active && <SessionCountdown expiresAt={item.expiresAt} durationMinutes={item.durationMinutes} clock={tenantClock} />}
              <Card className={active ? undefined : 'lg:col-span-2'}>
                <CardHeader title={TEXT.scopeTitle} />
                <DescriptionList
                  items={[
                    { label: ACCESS_HUB_TEXT.title, value: item.scope },
                    { label: TEXT.fields.ticket, value: `${item.ticketReference} · ${item.ticketTitle}` },
                    { label: TEXT.fields.approvedBy, value: item.decidedBy ?? '—' },
                    { label: TEXT.fields.started, value: item.activatedAt ? formatDateTime(item.activatedAt) : '—' },
                    { label: TEXT.fields.expires, value: item.expiresAt ? formatTime(item.expiresAt) : '—' },
                  ]}
                />
              </Card>
            </div>
            <Card className="animate-rise flex flex-col gap-4">
              <CardHeader className="mb-0" title={TEXT.activityTitle} />
              {item.activity.length > 0 ? (
                <Timeline items={item.activity.map((entry) => ({ id: entry.id, time: formatTime(entry.at), title: entry.text, tone: 'info' as const }))} />
              ) : (
                <p className="type-caption text-fg-muted">{TEXT.noActivity}</p>
              )}
            </Card>
            {active && (
              <div className="flex justify-end">
                <RevokeAction session={item} />
              </div>
            )}
          </div>
        );
      }}
    </QueryView>
  );
}
