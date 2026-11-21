import { useCallback } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ROLE_HOME } from '@/app/layouts/navigation';
import type { RoleKey } from '@/shared/types/platform';

interface RedirectState {
  from?: string;
}

/** Shared navigation for signed-out pages: tenant key, redirect after sign-in and query-preserving links. */
export function useAuthNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const tenantKey = params.get('tenant');
  const from = (location.state as RedirectState | null)?.from;

  /** Keeps the tenant in the query string when moving between institution screens. */
  const withTenant = useCallback((path: string) => (tenantKey ? `${path}?tenant=${encodeURIComponent(tenantKey)}` : path), [tenantKey]);

  /** Opens the page the user first asked for, if it belongs to their role, otherwise their home. */
  const goHome = useCallback(
    (role: RoleKey) => {
      const home = ROLE_HOME[role];
      void navigate(from?.startsWith(home) ? from : home, { replace: true });
    },
    [from, navigate],
  );

  return { navigate, params, tenantKey, withTenant, goHome };
}
