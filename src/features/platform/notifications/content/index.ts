import type { NotificationFilter, NotificationKind } from '@/features/platform/notifications/types';

export const NOTIFICATIONS_TEXT = {
  title: 'Notifications',
  description: 'Updates on your support requests and access decisions.',
  filterLabel: 'Show notifications',
  filters: { unread: 'Unread', all: 'All' } satisfies Record<NotificationFilter, string>,
  markAllRead: 'Mark all read',
  markRead: 'Mark read',
  open: 'Open',
  unread: 'Unread',
  emailed: 'Also emailed',
  yesterday: 'Yesterday',
  emptyTitle: 'You are all caught up',
  emptyText: 'New updates on your requests will appear here.',
  emptyUnreadTitle: 'No unread notifications',
  emptyUnreadText: 'Switch to All to see earlier updates.',
  failed: 'That did not go through. Try again.',
} as const;

export const NOTIFICATION_KIND_TEXT: Record<NotificationKind, { title: string; subtitle: string }> = {
  'support.ticket_updated': {
    title: 'Support request updated',
    subtitle: 'There is a new reply or status change on a request.',
  },
  'support_access.requested': {
    title: 'Support access requested',
    subtitle: 'Platform Support asked for temporary access to a ticket.',
  },
};
