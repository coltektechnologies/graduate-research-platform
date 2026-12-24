import { sessionStore } from '@/shared/session/sessionStore';
import { setAuthExpiredHandler } from '@/shared/api';
import { signOut } from './live/auth';
import { loadSessionUser, switchWorkspace } from './live/session';

/**
 * Restores the signed-in user from the backend session cookie on startup.
 * Leaves the app signed out when there is no session or it cannot be read.
 * From then on, an expired session on any request signs the app out.
 */
export async function restoreLiveSession(): Promise<void> {
  setAuthExpiredHandler(() => sessionStore.setUser(null));
  try {
    sessionStore.setUser(await loadSessionUser());
  } catch {
    sessionStore.setUser(null);
  }
}

/** Signs out of the backend and the app. */
export const signOutLive = (): Promise<void> => signOut();

/** Moves this tab into another of the signed-in person's workspaces. */
export async function switchLiveWorkspace(workspaceId: string): Promise<void> {
  const option = sessionStore.getUser()?.workspaces?.find((item) => item.id === workspaceId);
  if (!option) throw new Error('This workspace is no longer available.');
  sessionStore.setUser(await switchWorkspace(option));
}
