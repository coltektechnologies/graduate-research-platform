import { useQuery } from '@/shared/hooks/useQuery';
import { getInvitation, getTenantBranding, isAuthError } from '../api/authApi';
import { AUTH_ERRORS } from '../content/auth';

/** Institution name and key for institution sign-in screens. */
export const useTenantBranding = (tenantKey: string | null) =>
  useQuery(`tenant:${tenantKey ?? 'default'}`, () => getTenantBranding(tenantKey));

/** Invitation details for the activation screen. */
export const useInvitation = (token: string | null) => useQuery(`invitation:${token ?? 'default'}`, () => getInvitation(token));

/** Message for an auth error, or a general fallback. */
export const authErrorMessage = (error: unknown): string =>
  isAuthError(error) ? AUTH_ERRORS[error.code] : AUTH_ERRORS.invalid_credentials;
