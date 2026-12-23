import { PATHS } from '@/app/router/paths';
import { ForgotPasswordScreen, recoveryUsesCode } from '@/features/platform/auth';
import { useAuthNavigation } from './useAuthNavigation';

export default function ForgotPasswordPage() {
  const { tenantKey, withTenant, navigate } = useAuthNavigation();

  // With the real backend, recovery continues with an emailed code instead of a link.
  const next = recoveryUsesCode() ? PATHS.auth.createPassword : PATHS.auth.resetLinkSent;

  return (
    <ForgotPasswordScreen
      tenantKey={tenantKey}
      links={{ signIn: withTenant(PATHS.auth.signIn) }}
      onSent={(email) => void navigate(withTenant(next), { state: { email } })}
    />
  );
}
