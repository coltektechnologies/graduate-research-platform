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
