import { useCallback } from 'react';
import { PATHS } from '@/app/router/paths';
import { InvitationScreen } from '@/features/platform/auth';
import { useAuthNavigation } from './useAuthNavigation';

export default function InvitationPage() {
  const { params, goHome, navigate } = useAuthNavigation();
  const onExpired = useCallback(() => void navigate(PATHS.auth.invitationExpired, { replace: true }), [navigate]);

  return <InvitationScreen token={params.get('token')} onActivated={goHome} onExpired={onExpired} />;
}
