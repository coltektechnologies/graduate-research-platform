import { useLocation } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { ResetLinkSentScreen } from '@/features/platform/auth';
import { useAuthNavigation } from './useAuthNavigation';

export default function ResetLinkSentPage() {
  const { tenantKey, withTenant } = useAuthNavigation();
  const email = (useLocation().state as { email?: string } | null)?.email ?? null;

  return <ResetLinkSentScreen tenantKey={tenantKey} email={email} links={{ signIn: withTenant(PATHS.auth.signIn) }} />;
}
