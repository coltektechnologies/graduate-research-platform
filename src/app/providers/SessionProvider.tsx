import { useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { SessionContext } from '@/shared/hooks/useSession';
import { sessionStore } from '@/mocks';

/** Provides the signed-in user. Backed by the mock session until authentication is live. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(sessionStore.subscribe, sessionStore.getUser, sessionStore.getUser);

  const value = useMemo(
    () => ({ user, signOut: sessionStore.signOut, switchRole: sessionStore.signInAs }),
    [user],
  );

  return <SessionContext value={value}>{children}</SessionContext>;
}
