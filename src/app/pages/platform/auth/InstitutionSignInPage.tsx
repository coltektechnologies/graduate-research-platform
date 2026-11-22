import { PATHS } from '@/app/router/paths';
import { InstitutionSignInScreen } from '@/features/platform/auth';
import { useAuthNavigation } from './useAuthNavigation';

export default function InstitutionSignInPage() {
  const { tenantKey, withTenant, goHome, navigate } = useAuthNavigation();

  return (
    <InstitutionSignInScreen
      tenantKey={tenantKey}
      links={{ forgotPassword: withTenant(PATHS.auth.forgotPassword), platformSignIn: PATHS.auth.platformSignIn, help: PATHS.website.contact }}
      onSignedIn={goHome}
      onSuspended={() => void navigate(withTenant(PATHS.auth.accessUnavailable))}
    />
  );
}
