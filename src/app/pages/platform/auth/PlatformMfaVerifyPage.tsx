import { PATHS } from '@/app/router/paths';
import { PlatformMfaVerifyScreen } from '@/features/platform/auth';
import { useAuthNavigation } from './useAuthNavigation';

export default function PlatformMfaVerifyPage() {
  const { goHome } = useAuthNavigation();

  return <PlatformMfaVerifyScreen links={{ platformSignIn: PATHS.auth.platformSignIn }} onSignedIn={goHome} />;
}
