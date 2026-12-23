import { useMemo } from 'react';
import type { AccessScope, SessionUser } from '@/shared/types/platform';
import { useSession } from './useSession';

export interface Access {
  /** True when the backend returned access details (live mode). Mock sessions allow everything. */
  live: boolean;
  /** True when the person holds any of these backend role keys. */
  hasRole: (...keys: string[]) => boolean;
  /**
   * True when the person holds the capability. With a scope, the capability
   * must cover it: institution-wide, the exact unit, or a parent unit marked
   * `descendants` (pass the unit's parents in `within`).
   */
  can: (capability: string, scope?: AccessScope, within?: AccessScope[]) => boolean;
}

const sameScope = (a: AccessScope, b: AccessScope) =>
  a.kind === b.kind && (a.kind === 'institution' || (b.kind !== 'institution' && a.id === b.id));

/** Access helpers built from a session user. */
export function accessFor(user: SessionUser | null): Access {
  const access = user?.access;
  if (!access) return { live: false, hasRole: () => true, can: () => true };
  return {
    live: true,
    hasRole: (...keys) => keys.some((key) => access.roles.includes(key)),
    can: (capability, scope, within = []) => {
      if (access.platformCapabilities.includes(capability)) return true;
      return access.capabilities.some((grant) => {
        if (grant.capability !== capability) return false;
        if (!scope || grant.scope.kind === 'institution') return true;
        if (sameScope(grant.scope, scope)) return true;
        return grant.descendants && within.some((parent) => sameScope(grant.scope, parent));
      });
    },
  };
}

/** Backend roles and capabilities of the signed-in person, for showing actions. */
export function useAccess(): Access {
  const { user } = useSession();
  return useMemo(() => accessFor(user), [user]);
}
