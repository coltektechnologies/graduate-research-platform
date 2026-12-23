import { sessionStore } from '@/mocks';
import { signOut } from './live/auth';
import { loadSessionUser } from './live/session';

/**
 * Restores the signed-in user from the backend session cookie on startup.
 * Leaves the app signed out when there is no session or it cannot be read.
 */
export async function restoreLiveSession(): Promise<void> {
  try {
    sessionStore.setUser(await loadSessionUser());
  } catch {
    sessionStore.setUser(null);
  }
}

/** Signs out of the backend and the app. */
export const signOutLive = (): Promise<void> => signOut();
