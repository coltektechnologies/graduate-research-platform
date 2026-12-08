import { createEmitter, dataChanges, MOCK_NOW, mockMutation, mockQuery, nowIso } from '@/mocks';
import { notificationsTable } from '@/mocks/platform/notifications';
import { ENDPOINTS, gale, resolveInstitutionId } from '@/shared/api';
import { APP_CONFIG } from '@/shared/config/app';
import type { AppNotification, NotificationPage, NotificationQuery } from '@/features/platform/notifications/types';

/*
 * Notifications API. Calls the Gale backend when VITE_ENABLE_MOCKS=false,
 * otherwise uses the mock store. Every backend operation needs X-Institution-Id.
 *
 *   GET  /notifications                      list (limit, after, unread)
 *   GET  /notifications/{notificationId}     one notification
 *   POST /notifications/{notificationId}/read
 *   POST /notifications/read-bulk            { notificationIds } up to 50
 */

const USE_MOCKS = APP_CONFIG.useMocks;
const MAX_PAGE = 50;
const EMPTY_PAGE: NotificationPage = { items: [], optionalEmail: false, nextCursor: null };

/** Real-backend writes notify this so open lists refetch, as the mock store does. */
const backendChanges = createEmitter();
export const subscribeToNotifications = USE_MOCKS ? dataChanges.subscribe : backendChanges.subscribe;

/** Reference date for relative labels such as "Yesterday". */
export const notificationsNow = (): Date => (USE_MOCKS ? MOCK_NOW : new Date());

const NOT_SELECTED = 'No institution workspace is selected for this tab.';

const requireInstitution = async (): Promise<string> => {
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error(NOT_SELECTED);
  return institutionId;
};

const chunk = <T>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, index * size + size));

// ---------------------------------------------------------------- mock store

const mockPage = ({ unread, after, limit = 20 }: NotificationQuery): NotificationPage => {
  const all = notificationsTable
    .list()
    .filter((item) => !unread || item.readAt === null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const start = after ? all.findIndex((item) => item.id === after) + 1 : 0;
  const items = all.slice(start, start + limit);
  const hasMore = start + limit < all.length;
  return { items, optionalEmail: true, nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null };
};

const mockMarkRead = (ids: string[]) => {
  ids.forEach((id) => notificationsTable.update(id, (item) => ({ readAt: item.readAt ?? nowIso() })));
};

// ---------------------------------------------------------------- public API

export async function listNotifications(query: NotificationQuery = {}): Promise<NotificationPage> {
  const limit = Math.min(query.limit ?? MAX_PAGE, MAX_PAGE);
  if (USE_MOCKS) return mockQuery(() => mockPage({ ...query, limit }), { empty: () => EMPTY_PAGE });

  const institutionId = await resolveInstitutionId();
  if (!institutionId) return EMPTY_PAGE;
  return gale<NotificationPage>(ENDPOINTS.platform.notifications.list, {
    query: { limit, after: query.after, unread: query.unread ? 'true' : undefined },
    institutionId,
  });
}

export async function getNotification(id: string): Promise<AppNotification> {
  if (USE_MOCKS) return mockQuery(() => notificationsTable.get(id));
  return gale<AppNotification>(ENDPOINTS.platform.notifications.detail(id), { institutionId: await requireInstitution() });
}

export async function markNotificationRead(id: string): Promise<void> {
  if (USE_MOCKS) return mockMutation(() => mockMarkRead([id]));
  await gale<void>(ENDPOINTS.platform.notifications.markRead(id), { method: 'POST', institutionId: await requireInstitution() });
  backendChanges.notify();
}

/** Marks every given notification read, in batches of 50 as the backend requires. */
export async function markNotificationsRead(ids: string[]): Promise<void> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return;
  if (USE_MOCKS) return mockMutation(() => mockMarkRead(unique));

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
