import { PATHS } from '@/app/router/paths';
import { AccessUnavailableScreen } from '@/features/platform/auth';
import { useAuthNavigation } from './useAuthNavigation';

export default function AccessUnavailablePage() {
  const { tenantKey, withTenant } = useAuthNavigation();

  return <AccessUnavailableScreen tenantKey={tenantKey} links={{ signIn: withTenant(PATHS.auth.signIn), help: PATHS.website.contact }} />;
}
