import { useCallback, useState } from 'react';
import { PATHS } from '@/app/router/paths';
import { InvitationScreen } from '@/features/platform/auth';
import { useAuthNavigation } from './useAuthNavigation';

/**
 * Reads the invitation token from the link. The backend sends it after "#"
 * (so it never reaches server logs); older links use "?token=".
 */
const readToken = (params: URLSearchParams): string | null => {
  const fromHash = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('token');
  if (fromHash) {
    // Remove the token from the address bar once read.
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return fromHash;
  }
  return params.get('token');
};

export default function InvitationPage() {
  const { params, goHome, navigate } = useAuthNavigation();
  const [token] = useState(() => readToken(params));
  const onExpired = useCallback(() => void navigate(PATHS.auth.invitationExpired, { replace: true }), [navigate]);
  const onSetupRequired = useCallback(() => void navigate(PATHS.auth.platformMfaSetup, { replace: true }), [navigate]);
  const onRegistered = useCallback(() => void navigate(PATHS.auth.signIn, { replace: true }), [navigate]);

  return <InvitationScreen token={token} onActivated={goHome} onExpired={onExpired} onSetupRequired={onSetupRequired} onRegistered={onRegistered} />;
}
