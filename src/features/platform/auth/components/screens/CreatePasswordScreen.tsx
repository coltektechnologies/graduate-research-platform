import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClasses, PasswordInput, PasswordStrengthMeter, StateMessage } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useToast } from '@/shared/hooks/useToast';
import { hasRecoveryFlow, recoveryUsesCode, resetPassword } from '@/features/platform/auth/api/authApi';
import { AUTH_TEXT } from '@/features/platform/auth/content/auth';
import { authErrorMessage, useTenantBranding } from '@/features/platform/auth/hooks';
import { MIN_NEW_PASSWORD_LENGTH, scorePassword } from '@/shared/utils/password';
import { AuthCard, AuthLayout } from '../AuthLayout';
import { CodeInput } from '../CodeInput';
import { institutionPanel } from '../panels';

const TEXT = AUTH_TEXT.createPassword;
const CODE_TEXT = AUTH_TEXT.resetCode;
const CODE_LENGTH = 6;

export interface CreatePasswordScreenProps {
  tenantKey: string | null;
  /** Address the recovery code was sent to, when known. */
  email?: string | null;
  links?: { forgotPassword: string };
  onDone: () => void;
}

/** Set a new password, from a reset link or with the code from the recovery email. */
export function CreatePasswordScreen({ tenantKey, email = null, links, onDone }: CreatePasswordScreenProps) {
  const usesCode = recoveryUsesCode();
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();
  const [flowReady] = useState(hasRecoveryFlow);
  const tenant = useTenantBranding(tenantKey);
  const toast = useToast();
  const save = useMutation(resetPassword);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next = {
      password: password.length < MIN_NEW_PASSWORD_LENGTH ? AUTH_TEXT.validation.passwordTooShort : undefined,
      confirm: confirm !== password ? AUTH_TEXT.validation.passwordMismatch : undefined,
    };
    const codeMessage = usesCode && code.replace(/\s/g, '').length !== CODE_LENGTH ? AUTH_TEXT.validation.codeInvalid : undefined;
    setErrors(next);
    setCodeError(codeMessage);
    if (next.password || next.confirm || codeMessage) return;
    try {
      await save.mutate(password, code);
    } catch (caught) {
      setCodeError(authErrorMessage(caught));
      return;
    }
    toast.success(TEXT.success, TEXT.successDetail);
    onDone();
  };

  // Institution name for the context pill is added later, once institution details are available:
  // contextLabel={joinMeta(AUTH_TEXT.secureSignIn, institution.shortName)}
  return (
    <AuthLayout panel={institutionPanel(tenant.data?.name)} contextLabel={AUTH_TEXT.secureSignIn}>
      <AuthCard
        badge={TEXT.badge}
        eyebrow={TEXT.eyebrow}
        title={TEXT.title}
        description={usesCode ? (email ? CODE_TEXT.description(email) : CODE_TEXT.descriptionNoEmail) : TEXT.description}
        after={<p className="px-1 text-caption text-fg-muted">{TEXT.footnote}</p>}
      >
        {usesCode && !flowReady ? (
          <StateMessage
            icon="lock"
            tone="warning"
            title={CODE_TEXT.noFlowTitle}
            description={CODE_TEXT.noFlowText}
            action={
              links && (
                <Link to={links.forgotPassword} className={buttonClasses({ size: 'sm' })}>
                  {CODE_TEXT.startAgain}
                </Link>
              )
            }
          />
        ) : (
        <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
          {usesCode && <CodeInput label={CODE_TEXT.codeLabel} hint={CODE_TEXT.codeHint} value={code} onChange={setCode} error={codeError} />}
          <PasswordInput
            label={TEXT.newLabel}
            autoComplete="new-password"
            hint={TEXT.newHint}
            value={password}
            error={errors.password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <PasswordInput
            label={TEXT.confirmLabel}
            autoComplete="new-password"
            hint={TEXT.confirmHint}
            value={confirm}
            error={errors.confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />
          <PasswordStrengthMeter score={scorePassword(password)} />
          <Button type="submit" size="lg" fullWidth loading={save.pending}>
            {TEXT.submit}
          </Button>
        </form>
        )}
      </AuthCard>
    </AuthLayout>
  );
}
