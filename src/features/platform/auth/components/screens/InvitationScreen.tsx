import { useEffect, useState, type FormEvent } from 'react';
import { Button, ErrorState, Input, Panel, PasswordInput, PasswordStrengthMeter, Skeleton } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useToast } from '@/shared/hooks/useToast';
import type { RoleKey } from '@/shared/types/platform';
import { joinMeta } from '@/shared/utils/format';
import { activateInvitation, isAuthError } from '@/features/platform/auth/api/authApi';
import { AUTH_TEXT } from '@/features/platform/auth/content/auth';
import { authErrorMessage, useInvitation } from '@/features/platform/auth/hooks';
import { MIN_NEW_PASSWORD_LENGTH, scorePassword } from '@/shared/utils/password';
import { AuthCard, AuthLayout } from '../AuthLayout';
import { institutionPanel } from '../panels';

const TEXT = AUTH_TEXT.invitation;

export interface InvitationScreenProps {
  token: string | null;
  onActivated: (role: RoleKey) => void;
  onExpired: () => void;
  /** Platform staff invitations continue to authenticator setup. */
  onSetupRequired: () => void;
  /** External examiners registered in advance: no session, so continue to sign-in. */
  onRegistered?: () => void;
}

/** Activate an account from an institution invitation. */
export function InvitationScreen({ token, onActivated, onExpired, onSetupRequired, onRegistered }: InvitationScreenProps) {
  const invitation = useInvitation(token);
  const toast = useToast();
  const activate = useMutation(activateInvitation);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();

  const expired = invitation.status === 'error' && isAuthError(invitation.error) && invitation.error.code === 'invitation_expired';

  useEffect(() => {
    if (expired) onExpired();
  }, [expired, onExpired]);

  const details = invitation.data;

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!details) return;
    const message = password.length < MIN_NEW_PASSWORD_LENGTH ? AUTH_TEXT.validation.passwordTooShort : undefined;
    setError(message);
    if (message) return;
    try {
      const result = await activate.mutate(details.token, password);
      if ('next' in result) {
        if (result.next === 'registered') {
          toast.success(TEXT.registered, TEXT.registeredDetail);
          onRegistered?.();
          return;
        }
        onSetupRequired();
        return;
      }
      toast.success(TEXT.success, TEXT.successDetail);
      onActivated(result.role);
    } catch (caught) {
      if (isAuthError(caught) && caught.code === 'invitation_expired') {
        onExpired();
        return;
      }
      setError(authErrorMessage(caught));
    }
  };

  // Institution name for the context pill is added later, once institution details are available:
  // contextLabel={joinMeta(AUTH_TEXT.secureSignIn, institution.shortName)}
  return (
    <AuthLayout panel={institutionPanel(details?.institutionName)} contextLabel={AUTH_TEXT.secureSignIn}>
      <AuthCard
        title={TEXT.title}
        description={TEXT.description}
        after={
          <Panel size="sm" title={TEXT.scopeTitle}>
            {TEXT.scopeText}
          </Panel>
        }
      >
        {invitation.status === 'error' ? (
          <ErrorState description={authErrorMessage(invitation.error)} onRetry={invitation.refetch} />
        ) : !details ? (
          <div className="flex flex-col gap-3" role="status" aria-busy="true">
            <Skeleton className="h-16 w-full rounded-md" />
            <Skeleton className="h-10 w-full rounded-sm" />
            <Skeleton className="h-10 w-full rounded-sm" />
          </div>
        ) : (
          <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
            {details.email ? (
              <>
                <div className="flex animate-rise flex-col gap-1 rounded-md border border-success/20 bg-success-soft p-4">
                  <p className="type-label text-success uppercase">{TEXT.validLabel}</p>
                  <p className="type-card-heading text-fg">{details.institutionName}</p>
                  <p className="text-caption text-fg-muted">{joinMeta(details.roleLabel, details.scope)}</p>
                </div>
                <Input label={TEXT.emailLabel} value={details.email} readOnly leftIcon="mail" hint={TEXT.emailHint} />
              </>
            ) : (
              <Panel tone="info" size="sm" className="animate-rise">
                {TEXT.unknown.note}
              </Panel>
            )}
            <PasswordInput
              label={TEXT.passwordLabel}
              autoComplete="new-password"
              hint={TEXT.passwordHint}
              value={password}
              error={error}
              onChange={(event) => setPassword(event.target.value)}
            />
            {password && <PasswordStrengthMeter score={scorePassword(password)} />}
            <Button type="submit" size="lg" fullWidth loading={activate.pending}>
              {TEXT.submit}
            </Button>
          </form>
        )}
      </AuthCard>
    </AuthLayout>
  );
}
