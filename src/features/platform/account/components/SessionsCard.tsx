import { useState } from 'react';
import { Icon } from '@/shared/components/icons';
import { Button, Card, CardHeader, ConfirmDialog, QueryView, Skeleton, StatusBadge } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useQuery } from '@/shared/hooks/useQuery';
import { useToast } from '@/shared/hooks/useToast';
import { formatDateTime } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { listSessions, signOutEverywhere, signOutSession, subscribeToAccount } from '@/features/platform/account/api/accountApi';
import { ACCOUNT_TEXT } from '@/features/platform/account/content/account';
import { signOutLive } from '@/features/platform/auth';

const TEXT = ACCOUNT_TEXT.security;

/** Every signed-in session for this account, with sign out per session or everywhere. */
export function SessionsCard() {
  const toast = useToast();
  const sessions = useQuery('account:sessions', listSessions, subscribeToAccount);
  const revoke = useMutation(signOutSession);
  const revokeAll = useMutation(signOutEverywhere);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const onRevoke = async (id: string) => {
    setBusy(id);
    try {
      await revoke.mutate(id);
      toast.success(TEXT.deviceSignedOut);
    } finally {
      setBusy(null);
    }
  };

  const onRevokeAll = async () => {
    await revokeAll.mutate();
    setConfirming(false);
    // Every session has ended, including this one, so clear this tab too; the app then returns to sign-in.
    await signOutLive().catch(() => undefined);
  };

  return (
    <Card className="flex flex-col gap-4">
      <CardHeader
        className="mb-0"
        title={TEXT.devicesTitle}
        description={TEXT.devicesDescription}
        actions={
          <Button variant="secondary" size="sm" onClick={() => setConfirming(true)}>
            {TEXT.signOutAll}
          </Button>
        }
      />
      <QueryView query={sessions} loading={<Skeleton className="h-24 w-full rounded-md" />}>
        {(list) =>
          list.length === 0 ? (
            <p className="type-caption text-fg-muted">{TEXT.noDevices}</p>
          ) : (
            <ul className="stagger flex flex-col divide-y divide-border rounded-md border border-border">
              {list.map((session, index) => (
                <li key={session.id} style={staggerStyle(index)} className="flex items-center gap-3 px-4 py-3">
                  <span className="inline-flex size-8 items-center justify-center rounded-sm bg-surface-muted text-fg-muted">
                    <Icon name="laptop" size="sm" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="type-body-medium text-fg">{session.current ? TEXT.thisDevice : TEXT.otherDevice}</p>
                    <p className="type-caption text-fg-muted">
                      {TEXT.signedInAt(formatDateTime(session.createdAt))} · {TEXT.expiresAt(formatDateTime(session.expiresAt))}
                    </p>
                  </div>
                  {session.current ? (
                    <StatusBadge tone="success" size="sm">
                      {TEXT.sessionActive}
                    </StatusBadge>
                  ) : (
                    <Button variant="secondary" size="sm" loading={busy === session.id} onClick={() => void onRevoke(session.id)}>
                      {TEXT.signOutDevice}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )
        }
      </QueryView>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void onRevokeAll()}
        pending={revokeAll.pending}
        tone="danger"
        icon="power"
        title={TEXT.signOutAllTitle}
        description={TEXT.signOutAllText}
        confirmLabel={TEXT.signOutAll}
        confirmVariant="danger"
        cancelLabel={TEXT.cancel}
      />
    </Card>
  );
}
