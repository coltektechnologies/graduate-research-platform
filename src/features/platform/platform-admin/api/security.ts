import { dataChanges, MOCK_CONFIG, MOCK_NOW, mockMutation, settingsStore } from '@/mocks';
import { subscribeToBackend, USE_MOCKS } from '@/features/platform/platform-admin/api/live';

/** When the signed-in admin last re-entered their password. */
let lastReauthAt: number | null = null;

/** True when a sensitive action can run without asking for the password again. */
export const hasRecentReauth = (): boolean => {
  // The backend asks for a fresh authenticator sign-in itself, so no password prompt here.
  if (!USE_MOCKS) return true;
  if (lastReauthAt === null) return false;
  const windowMs = settingsStore.get().security.reauthWindowMinutes * 60_000;
  return Date.now() - lastReauthAt < windowMs;
};

export const reauthenticate = (password: string): Promise<void> =>
  mockMutation(() => {
    if (password.length < MOCK_CONFIG.minPasswordLength) throw new Error('reauth_failed');
    lastReauthAt = Date.now();
  });

/** Data change notifications for Platform Admin screens. */
export const subscribeToPlatform = USE_MOCKS ? dataChanges.subscribe : subscribeToBackend;

/** The mock clock's "today", used for countdowns. */
export const platformNow = (): Date => (USE_MOCKS ? MOCK_NOW : new Date());

