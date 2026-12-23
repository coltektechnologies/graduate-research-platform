import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROLE_HOME } from '@/app/layouts/navigation';
import { APP_CONFIG } from '@/shared/config/app';
import { useSession } from '@/shared/hooks/useSession';

/**
 * Pages for signed-out people only, such as sign in. A signed-in person is
 * sent to their workspace (or the page they first asked for, when it belongs
 * to it) instead of seeing the form again. Mock mode always has a sample
 * session, so the gate applies with the real backend only.
 */
export function GuestGate() {
  const { user } = useSession();
  const location = useLocation();
  if (!user || APP_CONFIG.useMocks) return <Outlet />;
  const home = ROLE_HOME[user.role];
  const from = (location.state as { from?: string } | null)?.from;
  return <Navigate to={from?.startsWith(home) ? from : home} replace />;
}
