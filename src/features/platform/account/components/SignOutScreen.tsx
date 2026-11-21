import { useState } from 'react';
import { Button, IconTile } from '@/shared/components/ui';
import { roleLabel } from '@/shared/config/roles';
import { useCurrentUser, useSession } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { joinMeta } from '@/shared/utils/format';
import { ACCOUNT_TEXT } from '@/features/platform/account/content/account';
import { useAccountOverview } from '@/features/platform/account/hooks';

const TEXT = ACCOUNT_TEXT.signOut;
/** Short pause so the sign-out reads as deliberate. */
const SIGN_OUT_DELAY_MS = 450;

export interface SignOutScreenProps {
  onCancel: () => void;
  onSignedOut: () => void;
}

/** Confirmation before ending the current session. */
export function SignOutScreen({ onCancel, onSignedOut }: SignOutScreenProps) {
  const user = useCurrentUser();
  const overview = useAccountOverview(user);
  const { signOut } = useSession();
  const toast = useToast();
  const [pending, setPending] = useState(false);

  const confirm = () => {
    setPending(true);
    window.setTimeout(() => {
      onSignedOut();
      signOut();
      toast.info(TEXT.done);
    }, SIGN_OUT_DELAY_MS);
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <section className="flex w-full max-w-lg animate-pop-in flex-col gap-5 rounded-lg border border-border bg-surface p-6 shadow-lg sm:p-8">
        <div className="flex items-center gap-4">
          <IconTile icon="signOut" tone="danger" className="animate-check" />
          <h1 className="type-section text-fg">{TEXT.title}</h1>
        </div>
        <p className="type-body text-fg-muted">{TEXT.description}</p>
        <div className="flex flex-col gap-1 rounded-md border border-border bg-surface-muted p-4">
          <p className="type-label text-fg-muted uppercase">{TEXT.sessionLabel}</p>
          <p className="type-card-heading text-fg">{joinMeta(user.name, roleLabel(user.role))}</p>
          <p className="text-caption text-fg-muted">{overview.data?.profile.institutionName ?? user.context}</p>
        </div>
        <p className="text-caption text-fg-muted">{TEXT.note}</p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel} disabled={pending}>
            {TEXT.cancel}
          </Button>
          <Button variant="danger" leftIcon="signOut" loading={pending} onClick={confirm}>
            {TEXT.confirm}
          </Button>
        </div>
      </section>
    </div>
  );
}
