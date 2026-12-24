import { subscribeToBackend } from '@/features/platform/platform-admin/api/live';

/** Data change notifications for Platform Admin screens. */
export const subscribeToPlatform = subscribeToBackend;

/** Today, used for countdowns. */
export const platformNow = (): Date => new Date();
