import { useState, type FormEvent } from 'react';
import { Button, Dialog, Input } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useToast } from '@/shared/hooks/useToast';
import type { PersonalDetails, SessionUser } from '@/shared/types/platform';
import { updatePersonalDetails } from '@/features/platform/account/api/accountApi';
import { ACCOUNT_TEXT } from '@/features/platform/account/content/account';

const TEXT = ACCOUNT_TEXT.editPersonal;

export interface EditPersonalDialogProps {
  open: boolean;
  onClose: () => void;
  user: SessionUser;
  personal: PersonalDetails;
}

/** Form for the details a user can change without review. */
export function EditPersonalDialog({ open, onClose, user, personal }: EditPersonalDialogProps) {
  const toast = useToast();
  const save = useMutation(updatePersonalDetails);
  const [draft, setDraft] = useState(personal);
  const [error, setError] = useState<string>();

  const close = () => {
    setDraft(personal);
    setError(undefined);
    onClose();
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.displayName.trim()) {
      setError(TEXT.displayNameRequired);
      return;
    }
    await save.mutate(user, { displayName: draft.displayName.trim(), phone: draft.phone.trim() });
    toast.success(TEXT.saved);
    onClose();
    setError(undefined);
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
          <Button type="submit" form="edit-personal" loading={save.pending}>
            {TEXT.save}
          </Button>
        </>
      }
    >
      <form id="edit-personal" noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
        <Input
          label={ACCOUNT_TEXT.profile.displayName}
          value={draft.displayName}
          error={error}
          onChange={(event) => setDraft({ ...draft, displayName: event.target.value })}
        />
        <Input
          label={ACCOUNT_TEXT.profile.phone}
          type="tel"
          leftIcon="phone"
          value={draft.phone}
          onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
        />
      </form>
    </Dialog>
  );
}
