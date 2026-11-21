import { PATHS } from '@/app/router/paths';
import { ForgotPasswordScreen } from '@/features/platform/auth';
import { useAuthNavigation } from './useAuthNavigation';

export default function ForgotPasswordPage() {
  const { tenantKey, withTenant, navigate } = useAuthNavigation();

  return (
    <ForgotPasswordScreen
      tenantKey={tenantKey}
      links={{ signIn: withTenant(PATHS.auth.signIn) }}
      onSent={(email) => void navigate(withTenant(PATHS.auth.resetLinkSent), { state: { email } })}
    />
  );
}
