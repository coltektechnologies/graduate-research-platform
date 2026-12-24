// Public API for the notifications feature. Export only what other modules may consume.
export { NotificationsScreen, type NotificationsScreenProps } from './components/NotificationsScreen';
export { useUnreadNotificationCount } from './hooks';
export type { AppNotification, NotificationKind, NotificationLinks } from './types';
