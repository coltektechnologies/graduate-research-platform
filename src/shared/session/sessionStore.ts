import type { SessionUser } from '@/shared/types/platform';
import { createEmitter } from '@/shared/utils/emitter';

const changes = createEmitter();
/** Kept in memory only: the backend session cookie is the source of truth and is restored on load. */
let currentUser: SessionUser | null = null;

/** The signed-in user, read by the session provider. */
export const sessionStore = {
  subscribe: changes.subscribe,
  getUser: (): SessionUser | null => currentUser,
  setUser: (user: SessionUser | null) => {
    currentUser = user;
    changes.notify();
  },
};
