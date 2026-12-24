import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { restoreLiveSession, signOutLive, switchLiveWorkspace } from '@/features/platform/auth';
import { SessionContext } from '@/shared/hooks/useSession';
import { sessionStore } from '@/shared/session/sessionStore';

const SESSION_TEXT = {
  restoring: 'Opening Gale…',
};

/** Provides the signed-in user. The session is restored from the backend cookie first. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [restored, setRestored] = useState(false);
  const user = useSyncExternalStore(sessionStore.subscribe, sessionStore.getUser, sessionStore.getUser);

  useEffect(() => {
    void restoreLiveSession().finally(() => setRestored(true));
  }, []);

  const value = useMemo(
    () => ({
      user,
      signOut: () => void signOutLive(),
      switchWorkspace: switchLiveWorkspace,
    }),
    [user],
  );

  if (!restored) {
    return (
      <div role="status" aria-live="polite" className="flex min-h-dvh items-center justify-center bg-app">
        <span className="flex animate-pulse items-center gap-3 type-body-medium text-fg-muted">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-primary" />
          {SESSION_TEXT.restoring}
        </span>
      </div>
    );
  }

  return <SessionContext value={value}>{children}</SessionContext>;
}
