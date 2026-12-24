import { createEmitter } from '@/shared/utils/emitter';
import { ENDPOINTS, gale, resolveInstitutionId } from '@/shared/api';
import type { AppNotification, NotificationPage, NotificationQuery } from '@/features/platform/notifications/types';

/*
 * Notifications API on the Gale backend.
 * Every backend operation needs X-Institution-Id.
 *
 *   GET  /notifications                      list (limit, after, unread)
 *   GET  /notifications/{notificationId}     one notification
 *   POST /notifications/{notificationId}/read
 *   POST /notifications/read-bulk            { notificationIds } up to 50
 */

const MAX_PAGE = 50;
const EMPTY_PAGE: NotificationPage = { items: [], optionalEmail: false, nextCursor: null };

/** Writes notify this so open lists refetch. */
const backendChanges = createEmitter();
export const subscribeToNotifications = backendChanges.subscribe;

/** Reference date for relative labels such as "Yesterday". */
export const notificationsNow = (): Date => (new Date());

const NOT_SELECTED = 'No institution workspace is selected for this tab.';

const requireInstitution = async (): Promise<string> => {
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error(NOT_SELECTED);
  return institutionId;
};

const chunk = <T>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, index * size + size));

// ---------------------------------------------------------------- public API

export async function listNotifications(query: NotificationQuery = {}): Promise<NotificationPage> {
  const limit = Math.min(query.limit ?? MAX_PAGE, MAX_PAGE);
  

  const institutionId = await resolveInstitutionId();
  if (!institutionId) return EMPTY_PAGE;
  return gale<NotificationPage>(ENDPOINTS.platform.notifications.list, {
    query: { limit, after: query.after, unread: query.unread ? 'true' : undefined },
    institutionId,
  });
}

export async function getNotification(id: string): Promise<AppNotification> {
  
  return gale<AppNotification>(ENDPOINTS.platform.notifications.detail(id), { institutionId: await requireInstitution() });
}

export async function markNotificationRead(id: string): Promise<void> {
  
  await gale<void>(ENDPOINTS.platform.notifications.markRead(id), { method: 'POST', institutionId: await requireInstitution() });
  backendChanges.notify();
}

/** Marks every given notification read, in batches of 50 as the backend requires. */
export async function markNotificationsRead(ids: string[]): Promise<void> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return;
  

  const institutionId = await requireInstitution();
  for (const notificationIds of chunk(unique, MAX_PAGE)) {
    await gale<void>(ENDPOINTS.platform.notifications.markReadBulk, {
      method: 'POST',
      body: { notificationIds },
      institutionId,
    });
  }
  backendChanges.notify();
}
