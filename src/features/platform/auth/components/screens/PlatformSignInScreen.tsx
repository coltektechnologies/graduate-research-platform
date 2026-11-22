import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input, Panel, PasswordInput, StatusBadge } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { signInToPlatform } from '@/features/platform/auth/api/authApi';
import { AUTH_TEXT } from '@/features/platform/auth/content/auth';
import { authErrorMessage } from '@/features/platform/auth/hooks';
import type { PlatformNextStep } from '@/features/platform/auth/types';
import { isEmail } from '@/features/platform/auth/utils';
import { AuthCard, AuthLayout } from '../AuthLayout';
import { platformPanel } from '../panels';

const TEXT = AUTH_TEXT.platformSignIn;

export interface PlatformSignInScreenProps {
  links: { forgotPassword: string; institutionSignIn: string };
  onNext: (step: PlatformNextStep) => void;
}

/** First step of sign in for COLTEK platform staff. */
export function PlatformSignInScreen({ links, onNext }: PlatformSignInScreenProps) {
  const signIn = useMutation(signInToPlatform);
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
      const result = await signIn.mutate({ email, password });
      onNext(result.next);
    } catch (error) {
      setFormError(authErrorMessage(error));
      setAttempts((value) => value + 1);
    }
  };

  return (
    <AuthLayout panel={platformPanel()} contextLabel={TEXT.contextLabel}>
      <AuthCard
        eyebrow={TEXT.eyebrow}
        title={TEXT.title}
        description={TEXT.description}
        shakeKey={attempts}
        after={
          <Link to={links.institutionSignIn} className="text-center text-caption text-fg-muted hover:text-primary hover:underline">
            {TEXT.institutionLink}
          </Link>
        }
      >
        <StatusBadge tone="info" dot>
          {TEXT.badge}
        </StatusBadge>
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
            <Link to={links.forgotPassword} className="self-end text-caption font-medium text-primary hover:underline">
              {TEXT.forgotPassword}
            </Link>
          </div>
          <Button type="submit" size="lg" fullWidth loading={signIn.pending}>
            {TEXT.submit}
          </Button>
        </form>
        <Panel tone="info" size="sm" title={TEXT.boundaryTitle}>
          {TEXT.boundaryText}
        </Panel>
      </AuthCard>
    </AuthLayout>
  );
}
