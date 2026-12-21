import { isLiveArea } from '@/shared/api';

/** Name used in VITE_LIVE_API to connect sign-in to the real backend. */
export const AUTH_AREA = 'auth';

export const isAuthLive = (): boolean => isLiveArea(AUTH_AREA);

/**
 * Sign-in options that exist in the screens but are not offered by the
 * backend yet. Switch one on once the backend supports it.
 */
export const AUTH_FEATURES = {
  /** Email code as another way for platform staff to finish signing in. */
  platformEmailCode: false,
  /** Single-use recovery codes shown after authenticator setup. */
  recoveryCodes: false,
} as const;
