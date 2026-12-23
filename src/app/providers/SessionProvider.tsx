import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { isAuthLive, restoreLiveSession, signOutLive, switchLiveWorkspace } from '@/features/platform/auth';
import { SessionContext } from '@/shared/hooks/useSession';
import { sessionStore } from '@/mocks';

const SESSION_TEXT = {
  restoring: 'Opening Gale…',
};

/**
 * Provides the signed-in user. With the real backend (VITE_LIVE_API=auth) the
 * session is restored from the backend cookie first; otherwise the mock
 * session is used straight away.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const live = isAuthLive();
  const [restored, setRestored] = useState(!live);
  const user = useSyncExternalStore(sessionStore.subscribe, sessionStore.getUser, sessionStore.getUser);

  useEffect(() => {
    if (!live) return;
    void restoreLiveSession().finally(() => setRestored(true));
  }, [live]);

  const value = useMemo(
    () => ({
      user,
      signOut: live ? () => void signOutLive() : sessionStore.signOut,
      switchRole: sessionStore.signInAs,
      switchWorkspace: live ? switchLiveWorkspace : () => Promise.resolve(),
    }),
    [user, live],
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
