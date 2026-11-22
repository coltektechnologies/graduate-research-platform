import { useState, type FormEvent } from 'react';
import { ConfirmDialog, PasswordInput } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useToast } from '@/shared/hooks/useToast';
import { reauthenticate } from '@/features/platform/platform-admin/api/security';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';

const TEXT = COMMON_TEXT.reauth;

export interface ReauthDialogProps {
  open: boolean;
  onClose: () => void;
  onVerified: () => void;
}

/** Asks for the password again before a protected Platform Admin action. */
export function ReauthDialog({ open, onClose, onVerified }: ReauthDialogProps) {
  const toast = useToast();
  const verify = useMutation(reauthenticate);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();

  const close = () => {
    setPassword('');
    setError(undefined);
    onClose();
  };

  const onSubmit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!password) {
      setError(TEXT.passwordRequired);
      return;
    }
    try {
      await verify.mutate(password);
      toast.success(TEXT.verified);
      setPassword('');
      setError(undefined);
      onVerified();
    } catch {
      setError(TEXT.passwordInvalid);
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onClose={close}
      onConfirm={() => void onSubmit()}
      tone="warning"
      icon="shield"
      title={TEXT.title}
      description={TEXT.description}
      summary={
        <>
          <span>{TEXT.reason}</span>
          <span>{TEXT.continueNote}</span>
        </>
      }
      summaryTone="info"
      confirmLabel={TEXT.confirm}
      pending={verify.pending}
    >
      <form noValidate onSubmit={(event) => void onSubmit(event)}>
        <PasswordInput
          label={TEXT.password}
          hint={TEXT.passwordHint}
          autoComplete="current-password"
          value={password}
          error={error}
          onChange={(event) => setPassword(event.target.value)}
        />
      </form>
    </ConfirmDialog>
  );
}
