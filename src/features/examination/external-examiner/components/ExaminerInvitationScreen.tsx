import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { AuthCard, AuthLayout } from '@/features/platform/auth';
import { ApiError } from '@/shared/api';
import { Button, buttonClasses, ConfirmDialog, Panel, PasswordInput, PasswordStrengthMeter, Textarea } from '@/shared/components/ui';
import { useSession } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { MIN_NEW_PASSWORD_LENGTH, scorePassword } from '@/shared/utils/password';
import { acceptInvitation, declineInvitation } from '../api/examinerApi';
import { EXAMINER_TEXT } from '../content';
import { forgetInvitation, readInvitationLink } from './invitationLink';

const TEXT = EXAMINER_TEXT.invitation;

const PANEL = { eyebrow: TEXT.eyebrow, title: TEXT.title, description: TEXT.scope };

const messageOf = (error: unknown) => (error instanceof ApiError || error instanceof Error ? error.message : String(error));

export interface ExaminerInvitationScreenProps {
  /** Called after acceptance; createdAccount is true when a new account was made and the examiner must sign in. */
  onAccepted: (result: { assignmentId: string; createdAccount: boolean }) => void;
}

/** Accept or decline an external examination invitation from the emailed link. */
export function ExaminerInvitationScreen({ onAccepted }: ExaminerInvitationScreenProps) {
  const { user } = useSession();
  const toast = useToast();
  const [link] = useState(readInvitationLink);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string>();
  const [accepting, setAccepting] = useState(false);
  const [declineOpen, setDeclineOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [declining, setDeclining] = useState(false);
  const [declined, setDeclined] = useState(false);

  const { invitationId, token } = link;

  const accept = async (input: { password: string } | { useExistingAccount: true }) => {
    if (!invitationId || !token) return;
    setAccepting(true);
    try {
      const result = await acceptInvitation(invitationId, { token, ...input });
      forgetInvitation(invitationId);
      toast.success(TEXT.accepted, result.createdAccount ? TEXT.acceptedNewAccount : undefined);
      onAccepted(result);
    } catch (error) {
      toast.error(TEXT.badge, messageOf(error));
    } finally {
      setAccepting(false);
    }
  };

  const onCreate = (event: FormEvent) => {
    event.preventDefault();
    const message = password.length < MIN_NEW_PASSWORD_LENGTH ? TEXT.passwordShort : undefined;
    setPasswordError(message);
    if (!message) void accept({ password });
  };

  const decline = async () => {
    if (!invitationId || !token || !reason.trim()) return;
    setDeclining(true);
    try {
      await declineInvitation(invitationId, token, reason);
      forgetInvitation(invitationId);
      setDeclineOpen(false);
      setDeclined(true);
    } catch (error) {
      toast.error(TEXT.decline, messageOf(error));
    } finally {
      setDeclining(false);
    }
  };

  return (
    <AuthLayout panel={PANEL}>
      <AuthCard badge={TEXT.badge} eyebrow={TEXT.eyebrow} title={TEXT.title} description={TEXT.description}>
        {declined ? (
          <Panel tone="success" icon title={TEXT.declined}>
            {TEXT.done}
          </Panel>
        ) : !invitationId || !token ? (
          <Panel tone="warning" icon>
            {TEXT.missing}
          </Panel>
        ) : (
          <div className="flex flex-col gap-5">
            {user ? (
              <div className="flex flex-col gap-3">
                <p className="type-caption text-fg-muted">{TEXT.signedInAs(user.email)}</p>
                <Button size="lg" fullWidth loading={accepting} onClick={() => void accept({ useExistingAccount: true })}>
                  {TEXT.acceptExisting}
                </Button>
              </div>
            ) : (
              <>
                <form noValidate onSubmit={onCreate} className="flex flex-col gap-4">
                  <p className="type-label text-fg">{TEXT.newAccount}</p>
                  <PasswordInput
                    label={TEXT.password}
                    autoComplete="new-password"
                    hint={TEXT.passwordHint}
                    value={password}
                    error={passwordError}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  {password && <PasswordStrengthMeter score={scorePassword(password)} />}
                  <Button type="submit" size="lg" fullWidth loading={accepting}>
                    {TEXT.acceptNew}
                  </Button>
                </form>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="type-caption text-fg-muted">{TEXT.haveAccount}</p>
                  <Link to={PATHS.auth.signIn} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                    {TEXT.signIn}
                  </Link>
                </div>
              </>
            )}
            <Button variant="ghost" onClick={() => setDeclineOpen(true)}>
              {TEXT.decline}
            </Button>
          </div>
        )}
      </AuthCard>
      <ConfirmDialog
        open={declineOpen}
        onClose={() => setDeclineOpen(false)}
        onConfirm={() => void decline()}
        pending={declining}
        confirmDisabled={reason.trim() === ''}
        tone="warning"
        icon="warning"
        title={TEXT.decline}
        confirmLabel={TEXT.declineConfirm}
        cancelLabel={EXAMINER_TEXT.common.cancel}
      >
        <Textarea label={TEXT.declineReason} hint={TEXT.declineReasonHint} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
      </ConfirmDialog>
    </AuthLayout>
  );
}
