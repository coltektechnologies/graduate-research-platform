import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { Button, buttonClasses, Panel, StateMessage, StatusBadge } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useToast } from '@/shared/hooks/useToast';
import type { RoleKey } from '@/shared/types/platform';
import { getPendingPlatformEmail, isAuthError, remainingCodeAttempts, verifyPlatformCode } from '@/features/platform/auth/api/authApi';
import { AUTH_TEXT, PLATFORM_PANEL } from '@/features/platform/auth/content/auth';
import { authErrorMessage } from '@/features/platform/auth/hooks';
import { AuthCard, AuthLayout } from '../AuthLayout';
import { CodeInput } from '../CodeInput';
import { platformPanel } from '../panels';

const SETUP = AUTH_TEXT.mfaSetup;
const VERIFY = AUTH_TEXT.mfaVerify;
const CODE_LENGTH = 6;

export interface PlatformMfaScreenProps {
  links: { platformSignIn: string };
  onSignedIn: (role: RoleKey) => void;
}

/** Shared state for both MFA screens: the code, errors and submission. */
function useCodeForm(onSignedIn: (role: RoleKey) => void, successTitle?: string, successDetail?: string) {
  const toast = useToast();
  const verify = useMutation(verifyPlatformCode);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (code.replace(/\s/g, '').length !== CODE_LENGTH) {
      setError(AUTH_TEXT.validation.codeInvalid);
      return;
    }
    try {
      const result = await verify.mutate(code);
      if (successTitle) toast.success(successTitle, successDetail);
      onSignedIn(result.role);
    } catch (caught) {
      setError(authErrorMessage(caught));
      setAttempts((value) => value + 1);
      if (isAuthError(caught) && (caught.code === 'rate_limited' || caught.code === 'session_expired')) setLocked(true);
      setCode('');
    }
  };

  return { code, setCode, error, attempts, locked, pending: verify.pending, onSubmit };
}

/** Message shown when the password step has not been completed. */
function NoPendingSignIn({ to }: { to: string }) {
  return (
    <StateMessage
      icon="lock"
      tone="warning"
      title={AUTH_TEXT.mfaVerify.noPending}
      action={
        <Link to={to} className={buttonClasses({ size: 'sm' })}>
          {AUTH_TEXT.mfaVerify.startAgain}
        </Link>
      }
    />
  );
}

/** First-time authenticator setup for platform accounts. */
export function PlatformMfaSetupScreen({ links, onSignedIn }: PlatformMfaScreenProps) {
  const toast = useToast();
  const form = useCodeForm(onSignedIn, SETUP.success, SETUP.successDetail);
  const email = getPendingPlatformEmail();

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(SETUP.manualKey.replace(/\s/g, ''));
    } finally {
      toast.info(SETUP.copied);
    }
  };

  return (
    <AuthLayout
      panel={platformPanel({
        title: SETUP.panelTitle,
        description: SETUP.panelText,
        card: { title: SETUP.panelCardTitle, items: SETUP.panelCardItems },
      })}
      contextLabel={AUTH_TEXT.platformSignIn.contextLabel}
    >
      <AuthCard eyebrow={SETUP.eyebrow} title={SETUP.title} description={SETUP.description} shakeKey={form.attempts}>
        {!email ? (
          <NoPendingSignIn to={links.platformSignIn} />
        ) : (
          <>
            <StatusBadge tone="info">{SETUP.step}</StatusBadge>
            <div className="grid gap-4 rounded-md border border-border bg-surface-muted p-4 sm:grid-cols-[auto_1fr]">
              <div
                aria-hidden="true"
                className="flex size-28 animate-pop-in items-center justify-center rounded-sm border-2 border-dashed border-border-strong bg-surface type-section text-fg-subtle"
              >
                <Icon name="qrCode" size="xl" />
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-body font-semibold text-fg">{SETUP.appTitle}</p>
                <ol className="flex list-decimal flex-col gap-1 pl-4 text-caption text-fg-muted">
                  {SETUP.appSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <button
                  type="button"
                  onClick={() => void copyKey()}
                  className="mt-1 flex w-fit flex-col items-start gap-0.5 rounded-xs bg-surface px-2.5 py-1.5 text-left transition-colors hover:bg-primary-soft"
                >
                  <span className="text-micro text-fg-muted">{SETUP.manualKeyLabel}</span>
                  <span className="inline-flex items-center gap-2 font-mono text-caption whitespace-nowrap text-fg">
                    {SETUP.manualKey}
                    <Icon name="copy" size="xs" />
                  </span>
                  <span className="sr-only">{SETUP.copyKey}</span>
                </button>
              </div>
            </div>
            <form noValidate onSubmit={(event) => void form.onSubmit(event)} className="flex flex-col gap-4">
              <CodeInput label={SETUP.codeLabel} hint={SETUP.codeHint} value={form.code} onChange={form.setCode} error={form.error} />
              <Button type="submit" size="lg" fullWidth loading={form.pending} disabled={form.locked}>
                {SETUP.submit}
              </Button>
            </form>
            <Panel tone="info" size="sm">
              {SETUP.recoveryNote}
            </Panel>
          </>
        )}
      </AuthCard>
    </AuthLayout>
  );
}

/** Second step of sign in for platform accounts that already use an authenticator. */
export function PlatformMfaVerifyScreen({ links, onSignedIn }: PlatformMfaScreenProps) {
  const toast = useToast();
  const form = useCodeForm(onSignedIn);
  const email = getPendingPlatformEmail();
  const attemptsLeft = remainingCodeAttempts();

  return (
    <AuthLayout
      panel={platformPanel({ card: { title: VERIFY.panelCardTitle, text: VERIFY.panelCardText }, eyebrow: PLATFORM_PANEL.eyebrow })}
      contextLabel={email ?? AUTH_TEXT.platformSignIn.contextLabel}
    >
      <AuthCard title={VERIFY.title} description={VERIFY.description} shakeKey={form.attempts}>
        {!email ? (
          <NoPendingSignIn to={links.platformSignIn} />
        ) : (
          <>
            <p className="-mt-2 inline-flex items-center gap-2 text-body font-medium text-fg">
              <Icon name="user" size="sm" className="text-fg-muted" />
              {email}
            </p>
            <form noValidate onSubmit={(event) => void form.onSubmit(event)} className="flex flex-col gap-4">
              <CodeInput
                label={VERIFY.codeLabel}
                value={form.code}
                onChange={form.setCode}
                error={form.error}
                hint={form.attempts > 0 && !form.locked ? VERIFY.attemptsLeft(attemptsLeft) : undefined}
              />
              <Button type="submit" size="lg" fullWidth loading={form.pending} disabled={form.locked}>
                {VERIFY.submit}
              </Button>
            </form>
            {form.locked ? (
              <Link to={links.platformSignIn} className={buttonClasses({ variant: 'secondary', fullWidth: true })}>
                {VERIFY.startAgain}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => toast.info(VERIFY.recoveryToast, VERIFY.recoveryToastDetail)}
                className="self-start text-caption font-medium text-primary hover:underline"
              >
                {VERIFY.recovery}
              </button>
            )}
            <p className="text-caption text-fg-muted">{VERIFY.footnote}</p>
          </>
        )}
      </AuthCard>
    </AuthLayout>
  );
}
