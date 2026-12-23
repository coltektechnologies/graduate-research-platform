import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { Button, buttonClasses, ChoiceCard, Input, Panel, StateMessage, StatusBadge } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useToast } from '@/shared/hooks/useToast';
import type { RoleKey } from '@/shared/types/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import {
  confirmAuthenticatorSetup,
  createRecoveryCodes,
  formatRecoveryCode,
  getPendingPlatformEmail,
  hasPendingSetup,
  isAuthError,
  remainingCodeAttempts,
  sendPlatformEmailCode,
  startAuthenticatorSetup,
  verifyPlatformCode,
} from '@/features/platform/auth/api/authApi';
import { AUTH_FEATURES } from '@/features/platform/auth/config';
import { AUTH_TEXT, PLATFORM_PANEL } from '@/features/platform/auth/content/auth';
import { authErrorMessage, useCountdown } from '@/features/platform/auth/hooks';
import { useQuery } from '@/shared/hooks/useQuery';
import type { MfaMethod } from '@/features/platform/auth/types';
import { AuthCard, AuthLayout } from '../AuthLayout';
import { CodeInput } from '../CodeInput';
import { platformPanel } from '../panels';

const SETUP = AUTH_TEXT.mfaSetup;
const VERIFY = AUTH_TEXT.mfaVerify;
const CODE_LENGTH = 6;
const RECOVERY_LENGTH = 9;
const RESEND_SECONDS = 30;
/** Ways to verify. Email and recovery codes appear only once the backend supports them. */
const METHODS: readonly { id: MfaMethod; icon: 'smartphone' | 'mail' | 'key' }[] = (
  [
    { id: 'app', icon: 'smartphone', enabled: true },
    { id: 'email', icon: 'mail', enabled: AUTH_FEATURES.platformEmailCode },
    { id: 'recovery', icon: 'key', enabled: AUTH_FEATURES.recoveryCodes },
  ] as const
).filter((item) => item.enabled);
const HAS_OTHER_METHODS = METHODS.length > 1;

export interface PlatformMfaScreenProps {
  links: { platformSignIn: string };
  onSignedIn: (role: RoleKey) => void;
}

/** Shared code entry state: the value, errors, attempts and submission. */
function useCodeForm(
  method: MfaMethod,
  onVerified: (role: RoleKey) => void | Promise<void>,
  check: (code: string, method: MfaMethod) => Promise<{ role: RoleKey }> = verifyPlatformCode,
) {
  const verify = useMutation(check);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);

  const reset = () => {
    setCode('');
    setError(undefined);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const clean = code.replace(/\s/g, '');
    const complete = method === 'recovery' ? clean.length === RECOVERY_LENGTH : clean.length === CODE_LENGTH;
    if (!complete) {
      setError(method === 'recovery' ? VERIFY.recoveryInvalid : AUTH_TEXT.validation.codeInvalid);
      return;
    }
    try {
      const result = await verify.mutate(code, method);
      await onVerified(result.role);
    } catch (caught) {
      setError(authErrorMessage(caught));
      setAttempts((value) => value + 1);
      if (isAuthError(caught) && (caught.code === 'rate_limited' || caught.code === 'session_expired')) setLocked(true);
      setCode('');
    }
  };

  return { code, setCode, error, attempts, locked, pending: verify.pending, onSubmit, reset };
}

/** Message shown when the password step has not been completed. */
function NoPendingSignIn({ to }: { to: string }) {
  return (
    <StateMessage
      icon="lock"
      tone="warning"
      title={VERIFY.noPending}
      action={
        <Link to={to} className={buttonClasses({ size: 'sm' })}>
          {VERIFY.startAgain}
        </Link>
      }
    />
  );
}

/** Single-use recovery codes shown once, right after setup. */
function RecoveryCodes({ codes, onContinue }: { codes: string[]; onContinue: () => void }) {
  const toast = useToast();
  const [stored, setStored] = useState(false);
  const text = codes.join('\n');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } finally {
      toast.info(SETUP.copiedCodes);
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = SETUP.downloadName;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <StatusBadge tone="success">{SETUP.recoveryStep}</StatusBadge>
      <div className="flex flex-col gap-3 rounded-md border border-border bg-surface-muted p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="type-label text-fg-muted">{SETUP.recoveryCount(codes.length)}</p>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" leftIcon="copy" onClick={() => void copy()}>
              {SETUP.copyCodes}
            </Button>
            <Button variant="secondary" size="sm" leftIcon="download" onClick={download}>
              {SETUP.downloadCodes}
            </Button>
          </div>
        </div>
        <ol className="stagger grid grid-cols-2 gap-2">
          {codes.map((code, index) => (
            <li
              key={code}
              style={staggerStyle(index)}
              className="rounded-xs border border-border bg-surface px-3 py-2 text-center font-mono type-body-medium tabular-nums text-fg"
            >
              {code}
            </li>
          ))}
        </ol>
      </div>
      <Panel tone="warning" size="sm">
        {SETUP.recoveryWarning}
      </Panel>
      <label className="flex cursor-pointer items-start gap-2.5 type-body text-fg">
        <input
          type="checkbox"
          checked={stored}
          onChange={(event) => setStored(event.target.checked)}
          className="mt-1 size-4 shrink-0 accent-primary"
        />
        {SETUP.recoveryConfirm}
      </label>
      <Button size="lg" fullWidth disabled={!stored} onClick={onContinue}>
        {SETUP.recoveryContinue}
      </Button>
    </>
  );
}

/** First-time authenticator setup for platform accounts, followed by recovery codes. */
export function PlatformMfaSetupScreen({ links, onSignedIn }: PlatformMfaScreenProps) {
  const toast = useToast();
  // Read once: the pending step is cleared as soon as the code is accepted.
  const [ready] = useState(hasPendingSetup);
  const setup = useQuery('auth:authenticator-setup', () => (ready ? startAuthenticatorSetup() : Promise.resolve(null)));
  const manualKey = setup.data?.manualKey ?? '';
  const [result, setResult] = useState<{ role: RoleKey; codes: string[] } | null>(null);

  const finish = (role: RoleKey) => {
    toast.success(SETUP.success, SETUP.successDetail);
    onSignedIn(role);
  };

  const form = useCodeForm(
    'app',
    async (role) => {
      if (AUTH_FEATURES.recoveryCodes) setResult({ role, codes: await createRecoveryCodes() });
      else finish(role);
    },
    (code) => confirmAuthenticatorSetup(code),
  );

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(manualKey.replace(/\s/g, ''));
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
      {result ? (
        <AuthCard key="codes" eyebrow={SETUP.eyebrow} title={SETUP.recoveryTitle} description={SETUP.recoveryDescription}>
          <RecoveryCodes codes={result.codes} onContinue={() => finish(result.role)} />
        </AuthCard>
      ) : (
        <AuthCard key="scan" eyebrow={SETUP.eyebrow} title={SETUP.title} description={SETUP.description} shakeKey={form.attempts}>
          {!ready || setup.status === 'error' ? (
            <NoPendingSignIn to={links.platformSignIn} />
          ) : (
            <>
              <StatusBadge tone="info">{SETUP.step}</StatusBadge>
              <div className="grid gap-4 rounded-md border border-border bg-surface-muted p-4">
                <div className="flex flex-col gap-2">
                  <p className="type-card-heading text-fg">{SETUP.appTitle}</p>
                  <ol className="flex list-decimal flex-col gap-1 pl-4 type-caption text-fg-muted">
                    {SETUP.appSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  {manualKey ? (
                    <button
                      type="button"
                      onClick={() => void copyKey()}
                      className="mt-1 flex w-fit max-w-full animate-pop-in flex-col items-start gap-0.5 rounded-xs bg-surface px-2.5 py-1.5 text-left transition-colors hover:bg-primary-soft"
                    >
                      <span className="type-label text-fg-muted">{SETUP.manualKeyLabel}</span>
                      <span className="inline-flex items-center gap-2 font-mono type-caption break-all text-fg">
                        {manualKey}
                        <Icon name="copy" size="xs" />
                      </span>
                      <span className="sr-only">{SETUP.copyKey}</span>
                    </button>
                  ) : (
                    <p role="status" className="type-caption text-fg-muted">
                      {SETUP.loadingKey}
                    </p>
                  )}
                </div>
              </div>
              <form noValidate onSubmit={(event) => void form.onSubmit(event)} className="flex flex-col gap-4">
                <CodeInput label={SETUP.codeLabel} hint={SETUP.codeHint} value={form.code} onChange={form.setCode} error={form.error} />
                <Button type="submit" size="lg" fullWidth loading={form.pending} disabled={form.locked}>
                  {SETUP.submit}
                </Button>
              </form>
              {AUTH_FEATURES.recoveryCodes && (
                <Panel tone="info" size="sm">
                  {SETUP.recoveryNote}
                </Panel>
              )}
            </>
          )}
        </AuthCard>
      )}
    </AuthLayout>
  );
}

/** Second step of sign in: authenticator app, email code or recovery code. */
export function PlatformMfaVerifyScreen({ links, onSignedIn }: PlatformMfaScreenProps) {
  const toast = useToast();
  const [email] = useState(getPendingPlatformEmail);
  const [method, setMethod] = useState<MfaMethod>('app');
  const [choosing, setChoosing] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const sendCode = useMutation(sendPlatformEmailCode);
  const resend = useCountdown();
  const form = useCodeForm(method, onSignedIn);
  const attemptsLeft = remainingCodeAttempts();

  const pickMethod = (next: MfaMethod) => {
    setMethod(next);
    setChoosing(false);
    form.reset();
  };

  const onSendCode = async () => {
    try {
      const result = await sendCode.mutate();
      setSentTo(result.sentTo);
      resend.start(RESEND_SECONDS);
      toast.success(VERIFY.emailSent(result.sentTo), VERIFY.emailSentDetail);
    } catch (caught) {
      toast.error(authErrorMessage(caught));
    }
  };

  const hint = form.attempts > 0 && !form.locked ? VERIFY.attemptsLeft(attemptsLeft) : undefined;
  const methodText = VERIFY.methods[method];

  return (
    <AuthLayout
      panel={platformPanel({ card: { title: VERIFY.panelCardTitle, text: VERIFY.panelCardText }, eyebrow: PLATFORM_PANEL.eyebrow })}
      contextLabel={email ?? AUTH_TEXT.platformSignIn.contextLabel}
    >
      <AuthCard title={VERIFY.title} description={choosing ? VERIFY.methodsTitle : methodText.description} shakeKey={form.attempts}>
        {!email ? (
          <NoPendingSignIn to={links.platformSignIn} />
        ) : choosing ? (
          <div className="stagger flex flex-col gap-2">
            {METHODS.map((item, index) => (
              <div key={item.id} style={staggerStyle(index)}>
                <ChoiceCard
                  icon={item.icon}
                  title={VERIFY.methods[item.id].label}
                  description={VERIFY.methods[item.id].description}
                  selected={method === item.id}
                  onSelect={() => pickMethod(item.id)}
                />
              </div>
            ))}
          </div>
        ) : (
          <>
            <p className="-mt-2 inline-flex items-center gap-2 type-body-medium text-fg">
              <Icon name={METHODS.find((item) => item.id === method)?.icon ?? 'smartphone'} size="sm" className="text-fg-muted" />
              {method === 'email' && sentTo ? sentTo : email}
            </p>

            {method === 'email' && (
              <Button
                variant="secondary"
                fullWidth
                leftIcon="send"
                loading={sendCode.pending}
                disabled={resend.seconds > 0}
                onClick={() => void onSendCode()}
              >
                {resend.seconds > 0 ? VERIFY.resendIn(resend.seconds) : sentTo ? VERIFY.resendEmailCode : VERIFY.sendEmailCode}
              </Button>
            )}

            {(method !== 'email' || sentTo) && (
              <form key={method} noValidate onSubmit={(event) => void form.onSubmit(event)} className="flex animate-rise flex-col gap-4">
                {method === 'recovery' ? (
                  <Input
                    label={VERIFY.recoveryCodeLabel}
                    value={form.code}
                    onChange={(event) => form.setCode(formatRecoveryCode(event.target.value))}
                    placeholder={VERIFY.recoveryCodePlaceholder}
                    hint={hint ?? VERIFY.recoveryCodeHint}
                    error={form.error}
                    autoComplete="off"
                    spellCheck={false}
                    className="text-center font-mono uppercase tabular-nums"
                  />
                ) : (
                  <CodeInput
                    label={method === 'email' ? VERIFY.emailCodeLabel : VERIFY.codeLabel}
                    value={form.code}
                    onChange={form.setCode}
                    error={form.error}
                    hint={hint ?? (method === 'email' ? VERIFY.emailHint : undefined)}
                  />
                )}
                <Button type="submit" size="lg" fullWidth loading={form.pending} disabled={form.locked}>
                  {VERIFY.submit}
                </Button>
              </form>
            )}

            {form.locked ? (
              <Link to={links.platformSignIn} className={buttonClasses({ variant: 'secondary', fullWidth: true })}>
                {VERIFY.startAgain}
              </Link>
            ) : !HAS_OTHER_METHODS ? (
              <p className="type-caption text-fg-muted">{VERIFY.lostDevice}</p>
            ) : (
              <button
                type="button"
                onClick={() => (method === 'app' ? setChoosing(true) : pickMethod('app'))}
                className="self-start type-button text-primary hover:underline"
              >
                {method === 'app' ? VERIFY.recovery : VERIFY.backToApp}
              </button>
            )}
            <p className="type-caption text-fg-muted">{VERIFY.footnote}</p>
          </>
        )}
      </AuthCard>
    </AuthLayout>
  );
}
