import { APP_CONFIG } from '@/shared/config/app';

/** Sign in uses the real backend whenever mocks are off (VITE_ENABLE_MOCKS=false). */
export const isAuthLive = (): boolean => !APP_CONFIG.useMocks;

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
