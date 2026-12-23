import { useLocation } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { CreatePasswordScreen } from '@/features/platform/auth';
import { useAuthNavigation } from './useAuthNavigation';

export default function CreatePasswordPage() {
  const { tenantKey, withTenant, navigate } = useAuthNavigation();
  const email = (useLocation().state as { email?: string } | null)?.email ?? null;

  return (
    <CreatePasswordScreen
      tenantKey={tenantKey}
      email={email}
      links={{ forgotPassword: withTenant(PATHS.auth.forgotPassword) }}
      onDone={() => void navigate(withTenant(PATHS.auth.signIn), { replace: true })}
    />
  );
}
