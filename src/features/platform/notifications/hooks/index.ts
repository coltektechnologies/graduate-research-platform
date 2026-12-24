import { useEffect, useSyncExternalStore } from 'react';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useQuery } from '@/shared/hooks/useQuery';
import { listNotifications, subscribeToNotifications } from '@/features/platform/notifications/api/notificationsApi';
import type { NotificationFilter } from '@/features/platform/notifications/types';

/** The signed-in user's notifications, newest first. */
export const useNotifications = (filter: NotificationFilter) => {
  const user = useCurrentUser();
  return useQuery(
    `notifications:${user.id}:${filter}`,
    () => listNotifications({ unread: filter === 'unread' }),
    subscribeToNotifications,
  );
};

const POLL_MS = 60_000;
/** Enough to show "99+" without reading the whole inbox. */
const COUNT_PAGES = 2;

const countUnread = async (): Promise<number> => {
  let total = 0;
  let after: string | undefined;
  for (let page = 0; page < COUNT_PAGES; page += 1) {
    const result = await listNotifications({ unread: true, limit: 50, after });
    total += result.items.length;
    if (!result.nextCursor) break;
    after = result.nextCursor;
  }
  return total;
};

/** One poller for the whole app, however many places show the count. */
const unreadStore = (() => {
  let count = 0;
  let owner = '';
  let timer: number | undefined;
  let unsubscribe: (() => void) | undefined;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((listener) => listener());
  const refresh = () => {
    if (document.visibilityState !== 'visible') return;
    const asked = owner;
    countUnread()
      .then((value) => {
        if (asked === owner && value !== count) {
          count = value;
          emit();
        }
      })
      // A failed check keeps the last count; the next poll tries again.
      .catch(() => undefined);
  };
  const start = () => {
    refresh();
    timer = window.setInterval(refresh, POLL_MS);
    unsubscribe = subscribeToNotifications(refresh);
    document.addEventListener('visibilitychange', refresh);
  };
  const stop = () => {
    window.clearInterval(timer);
    unsubscribe?.();
    document.removeEventListener('visibilitychange', refresh);
  };
  return {
    /** Starts over when a different person or workspace is signed in. */
    setOwner: (next: string) => {
      if (next === owner) return;
      owner = next;
      count = 0;
      emit();
      if (listeners.size > 0) refresh();
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      if (listeners.size === 1) start();
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) stop();
      };
    },
    get: () => count,
  };
})();

/**
 * Unread notifications for the signed-in user. Checks every minute while the tab is visible,
 * straight away when the tab comes back, and after anything is marked read.
 */
export function useUnreadNotificationCount(): number {
  const user = useCurrentUser();
  useEffect(() => unreadStore.setOwner(`${user.id}:${user.institutionId ?? ''}`), [user.id, user.institutionId]);
  return useSyncExternalStore(unreadStore.subscribe, unreadStore.get);
}
