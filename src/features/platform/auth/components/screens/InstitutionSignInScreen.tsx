import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { Button, Input, Panel, PasswordInput } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import type { RoleKey } from '@/shared/types/platform';
import {
  isAuthError,
  resendInstitutionEmailCode,
  signInToInstitution,
  verifyInstitutionEmailCode,
} from '@/features/platform/auth/api/authApi';
import { AUTH_TEXT } from '@/features/platform/auth/content/auth';
import { authErrorMessage, useCountdown, useTenantBranding } from '@/features/platform/auth/hooks';
import { isEmail } from '@/features/platform/auth/utils';
import { AuthCard, AuthLayout } from '../AuthLayout';
import { CodeInput } from '../CodeInput';
import { institutionPanel, institutionTitle, secureSignInLabel } from '../panels';

const TEXT = AUTH_TEXT.institutionSignIn;
const STEP = TEXT.emailStep;
const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;

export interface InstitutionSignInScreenProps {
  tenantKey: string | null;
  links: { forgotPassword: string; platformSignIn: string; help: string };
  onSignedIn: (role: RoleKey) => void;
  onSuspended: () => void;
}

/** Institution sign in for students and staff. */
export function InstitutionSignInScreen({ tenantKey, links, onSignedIn, onSuspended }: InstitutionSignInScreenProps) {
  const tenant = useTenantBranding(tenantKey);
  const signIn = useMutation(signInToInstitution);
  const verify = useMutation(verifyInstitutionEmailCode);
  const resend = useMutation(resendInstitutionEmailCode);
  const countdown = useCountdown();
  /** Set when the institution asks for an emailed code after the password. */
  const [codeSentTo, setCodeSentTo] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const errors = {
      email: !email ? AUTH_TEXT.validation.emailRequired : !isEmail(email) ? AUTH_TEXT.validation.emailInvalid : undefined,
      password: !password ? AUTH_TEXT.validation.passwordRequired : undefined,
    };
    setFieldErrors(errors);
    setFormError(null);
    if (errors.email || errors.password) return;
    try {
      const result = await signIn.mutate({ email, password, institutionKey: tenantKey });
      if ('next' in result) {
        setCodeSentTo(result.email);
        countdown.start(RESEND_SECONDS);
        return;
      }
      onSignedIn(result.role);
    } catch (error) {
      if (isAuthError(error) && error.code === 'account_suspended') {
        onSuspended();
        return;
      }
      setFormError(authErrorMessage(error));
      setAttempts((value) => value + 1);
    }
  };

  const onVerify = async (event: FormEvent) => {
    event.preventDefault();
    if (code.replace(/\s/g, '').length !== CODE_LENGTH) {
      setCodeError(AUTH_TEXT.validation.codeInvalid);
      return;
    }
    setCodeError(undefined);
    try {
      const result = await verify.mutate(code);
      onSignedIn(result.role);
    } catch (error) {
      setCodeError(authErrorMessage(error));
      setAttempts((value) => value + 1);
      setCode('');
    }
  };

  const onResend = async () => {
    try {
      await resend.mutate();
    } finally {
      countdown.start(RESEND_SECONDS);
      setFormError(null);
    }
  };

  const backToPassword = () => {
    setCodeSentTo(null);
    setCode('');
    setCodeError(undefined);
    setPassword('');
  };

  if (codeSentTo) {
    return (
      <AuthLayout panel={institutionPanel(institutionTitle(tenant))} contextLabel={secureSignInLabel(tenant.data?.shortName)}>
        <AuthCard key="code" eyebrow={STEP.eyebrow} title={STEP.title} description={STEP.description(codeSentTo)} shakeKey={attempts}>
          <form noValidate onSubmit={(event) => void onVerify(event)} className="flex animate-rise flex-col gap-4">
            <CodeInput label={STEP.codeLabel} hint={STEP.codeHint} value={code} onChange={setCode} error={codeError} />
            <Button type="submit" size="lg" fullWidth loading={verify.pending}>
              {STEP.submit}
            </Button>
          </form>
          <Button
            variant="secondary"
            fullWidth
            leftIcon="send"
            loading={resend.pending}
            disabled={countdown.seconds > 0}
            onClick={() => void onResend()}
          >
            {countdown.seconds > 0 ? STEP.resendIn(countdown.seconds) : STEP.resend}
          </Button>
          <button type="button" onClick={backToPassword} className="self-start type-button text-primary hover:underline">
            {STEP.back}
          </button>
        </AuthCard>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      panel={institutionPanel(institutionTitle(tenant))}
      contextLabel={secureSignInLabel(tenant.data?.shortName)}
    >
      <AuthCard
        eyebrow={TEXT.eyebrow}
        title={TEXT.title}
        description={TEXT.description}
        shakeKey={attempts}
        after={
          <div className="flex animate-rise flex-col items-center gap-3 rounded-md border border-border bg-surface/60 px-5 py-4 text-center [animation-delay:150ms]">
            <p className="inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 type-body text-fg-muted">
              <Icon name="support" size="sm" className="text-primary" />
              {TEXT.trouble}
              <Link to={links.help} className="type-body-medium text-primary underline-offset-4 hover:underline">
                {TEXT.getHelp}
              </Link>
            </p>
            <span aria-hidden="true" className="h-px w-12 bg-border" />
            <Link to={links.platformSignIn} className="type-caption text-fg-muted transition-colors hover:text-primary hover:underline">
              {TEXT.platformLink}
            </Link>
          </div>
        }
      >
        <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
          {formError && (
            <Panel tone="danger" size="sm" role="alert" className="animate-rise">
              {formError}
            </Panel>
          )}
          <Input
            label={TEXT.emailLabel}
            type="email"
            autoComplete="username"
            leftIcon="mail"
            placeholder={TEXT.emailPlaceholder}
            hint={TEXT.emailHint}
            value={email}
            error={fieldErrors.email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <div className="flex flex-col gap-2">
            <PasswordInput
              label={TEXT.passwordLabel}
              autoComplete="current-password"
              hint={TEXT.passwordHint}
              value={password}
              error={fieldErrors.password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <Link to={links.forgotPassword} className="self-end type-label text-primary hover:underline">
              {TEXT.forgotPassword}
            </Link>
          </div>
          <Button type="submit" size="lg" fullWidth loading={signIn.pending}>
            {TEXT.submit}
          </Button>
        </form>

        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-3 type-label text-fg-subtle uppercase">
            <span className="h-px flex-1 bg-border" />
            {TEXT.needAccess}
            <span className="h-px flex-1 bg-border" />
          </p>
          <Panel size="sm" title={TEXT.noRegistrationTitle}>
            {TEXT.noRegistrationText}
          </Panel>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
