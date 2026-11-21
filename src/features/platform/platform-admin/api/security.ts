import { dataChanges, isConflictError, MOCK_CONFIG, MOCK_NOW, mockMutation, settingsStore, type MockConflictError } from '@/mocks';

/** When the signed-in admin last re-entered their password. */
let lastReauthAt: number | null = null;

/** True when a sensitive action can run without asking for the password again. */
export const hasRecentReauth = (): boolean => {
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
export const subscribeToPlatform = dataChanges.subscribe;

/** The mock clock's "today", used for countdowns. */
export const platformNow = (): Date => MOCK_NOW;

export { isConflictError, type MockConflictError };
