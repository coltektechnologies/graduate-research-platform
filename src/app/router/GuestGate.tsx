import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROLE_HOME } from '@/app/layouts/navigation';
import { useSession } from '@/shared/hooks/useSession';

/**
 * Pages for signed-out people only, such as sign in. A signed-in person is
 * sent to their workspace (or the page they first asked for, when it belongs
 * to it) instead of seeing the form again.
 */
export function GuestGate() {
  const { user } = useSession();
  const location = useLocation();
  if (!user) return <Outlet />;
  const home = ROLE_HOME[user.role];
  const from = (location.state as { from?: string } | null)?.from;
  return <Navigate to={from?.startsWith(home) ? from : home} replace />;
}
