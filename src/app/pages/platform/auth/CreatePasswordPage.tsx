import { PATHS } from '@/app/router/paths';
import { CreatePasswordScreen } from '@/features/platform/auth';
import { useAuthNavigation } from './useAuthNavigation';

export default function CreatePasswordPage() {
  const { tenantKey, withTenant, navigate } = useAuthNavigation();

  return <CreatePasswordScreen tenantKey={tenantKey} onDone={() => void navigate(withTenant(PATHS.auth.signIn), { replace: true })} />;
}
