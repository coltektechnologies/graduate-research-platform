import { PATHS } from '@/app/router/paths';
import { PlatformSignInScreen } from '@/features/platform/auth';
import { useAuthNavigation } from './useAuthNavigation';

export default function PlatformSignInPage() {
  const { navigate } = useAuthNavigation();

  return (
    <PlatformSignInScreen
      links={{ forgotPassword: PATHS.auth.forgotPassword, institutionSignIn: PATHS.auth.signIn }}
      onNext={(step) => void navigate(step === 'setup' ? PATHS.auth.platformMfaSetup : PATHS.auth.platformMfaVerify)}
    />
  );
}
