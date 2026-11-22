import { PATHS } from '@/app/router/paths';
import { PlatformMfaSetupScreen } from '@/features/platform/auth';
import { useAuthNavigation } from './useAuthNavigation';

export default function PlatformMfaSetupPage() {
  const { goHome } = useAuthNavigation();

  return <PlatformMfaSetupScreen links={{ platformSignIn: PATHS.auth.platformSignIn }} onSignedIn={goHome} />;
}
