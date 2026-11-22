import { Navigate } from 'react-router-dom';
import { ROLE_HOME } from '@/app/layouts/navigation';
import { useSession } from '@/shared/hooks/useSession';
import { PATHS } from './paths';

/** Sends "/app" to the signed-in role's own dashboard. */
export function RoleHomeRedirect() {
  const { user } = useSession();
  return <Navigate to={user ? ROLE_HOME[user.role] : PATHS.auth.signIn} replace />;
}
