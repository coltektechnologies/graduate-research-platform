import { useState, type FormEvent } from 'react';
import { Button, Dialog, PasswordInput, PasswordStrengthMeter } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useToast } from '@/shared/hooks/useToast';
import { MIN_NEW_PASSWORD_LENGTH, scorePassword } from '@/shared/utils/password';
import { changePassword, WRONG_PASSWORD } from '@/features/platform/account/api/accountApi';
import { ACCOUNT_TEXT } from '@/features/platform/account/content/account';

const TEXT = ACCOUNT_TEXT.changePassword;
const EMPTY = { current: '', next: '', confirm: '' };

export interface ChangePasswordDialogProps {
  open: boolean;
  onClose: () => void;
}

/** Change the password for the signed-in account. */
export function ChangePasswordDialog({ open, onClose }: ChangePasswordDialogProps) {
  const toast = useToast();
  const save = useMutation(changePassword);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<typeof EMPTY>>({});

  const close = () => {
    setValues(EMPTY);
    setErrors({});
    onClose();
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next = {
      current: values.current ? undefined : TEXT.currentRequired,
      next: values.next.length < MIN_NEW_PASSWORD_LENGTH ? TEXT.tooShort : undefined,
      confirm: values.confirm !== values.next ? TEXT.mismatch : undefined,
    };
    setErrors(next);
    if (next.current || next.next || next.confirm) return;
    try {
      await save.mutate(values.current, values.next);
    } catch (error) {
      if (error instanceof Error && error.message === WRONG_PASSWORD) {
        setErrors({ current: TEXT.wrongCurrent });
        return;
      }
      throw error;
    }
    toast.success(TEXT.success, TEXT.successDetail);
    close();
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      title={TEXT.title}
      description={TEXT.description}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={save.pending}>
            {ACCOUNT_TEXT.changeRequest.cancel}
          </Button>
          <Button type="submit" form="change-password" loading={save.pending}>
            {TEXT.submit}
          </Button>
        </>
      }
    >
      <form id="change-password" noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
        <PasswordInput
          label={TEXT.current}
          autoComplete="current-password"
          value={values.current}
          error={errors.current}
          onChange={(event) => setValues({ ...values, current: event.target.value })}
        />
        <PasswordInput
          label={TEXT.next}
          autoComplete="new-password"
          hint={TEXT.nextHint}
          value={values.next}
          error={errors.next}
          onChange={(event) => setValues({ ...values, next: event.target.value })}
        />
        <PasswordInput
          label={TEXT.confirm}
          autoComplete="new-password"
          value={values.confirm}
          error={errors.confirm}
          onChange={(event) => setValues({ ...values, confirm: event.target.value })}
        />
        <PasswordStrengthMeter score={scorePassword(values.next)} />
      </form>
    </Dialog>
  );
}
