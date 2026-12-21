import { AUTH_TEXT } from '../content/auth';
import { isAuthLive } from '../config';
import type {
  AuthenticatorSetup,
  InstitutionSignInResult,
  InvitationDetails,
  InvitationResult,
  MfaMethod,
  PlatformSignInResult,
  SignedIn,
  TenantBranding,
} from '../types';
import { AuthError } from './errors';
import * as live from './live/auth';
import * as mock from './mockAuth';

/*
 * Sign-in services used by the screens. Each one calls the real backend when
 * the auth area is switched on (VITE_LIVE_API=auth) and mock data otherwise,
 * so the screens never need to know which is in use.
 */

export { AuthError, isAuthError } from './errors';
export { formatRecoveryCode } from './mockAuth';

export interface Credentials {
  email: string;
  password: string;
  /** Institution key from the sign-in link. Needed for student accounts. */
  institutionKey?: string | null;
}

export const getTenantBranding = (tenantKey: string | null): Promise<TenantBranding | null> => mock.getTenantBranding(tenantKey);

export const signInToInstitution = (credentials: Credentials): Promise<InstitutionSignInResult> =>
  isAuthLive()
    ? live.signInToInstitution(credentials.email, credentials.password, credentials.institutionKey ?? null)
    : mock.signInToInstitution(credentials);

export const verifyInstitutionEmailCode = (code: string): Promise<SignedIn> =>
  isAuthLive() ? live.verifyInstitutionEmailCode(code) : Promise.reject(new AuthError('session_expired'));

export const resendInstitutionEmailCode = (): Promise<void> =>
  isAuthLive() ? live.resendInstitutionEmailCode() : Promise.resolve();

export const signInToPlatform = (credentials: Credentials): Promise<PlatformSignInResult> =>
  isAuthLive() ? live.signInToPlatform(credentials.email, credentials.password) : mock.signInToPlatform(credentials);

export const getPendingPlatformEmail = (): string | null => (isAuthLive() ? live.getPendingEmail() : mock.getPendingPlatformEmail());

export const verifyPlatformCode = (code: string, method: MfaMethod = 'app'): Promise<SignedIn> =>
  isAuthLive() ? live.verifyAuthenticatorCode(code) : mock.verifyPlatformCode(code, method);

export const sendPlatformEmailCode = (): Promise<{ sentTo: string }> =>
  isAuthLive() ? Promise.reject(new AuthError('service_unavailable')) : mock.sendPlatformEmailCode();

export const createRecoveryCodes = (): Promise<string[]> => mock.createRecoveryCodes();

/** Attempts left on the mock code check. The backend reports its own limit as rate_limited. */
export const remainingCodeAttempts = (): number => (isAuthLive() ? 3 : mock.remainingCodeAttempts());

export const requestPasswordReset = (email: string, institutionKey: string | null = null): Promise<{ email: string }> =>
  isAuthLive() ? live.requestPasswordReset(email, institutionKey) : mock.requestPasswordReset(email);

/** The backend sends a 6-digit recovery code by email; mock data sends a link instead. */
export const recoveryUsesCode = (): boolean => isAuthLive();

export const hasRecoveryFlow = (): boolean => (isAuthLive() ? live.hasRecoveryFlow() : true);

export const resetPassword = (password: string, code = ''): Promise<void> =>
  isAuthLive() ? live.resetPassword(password, code) : mock.resetPassword(password);

/**
 * Invitation details. The backend does not reveal invitation details before
 * acceptance, so live mode returns only the token and the screen hides the rest.
 */
export const getInvitation = (token: string | null): Promise<InvitationDetails> => {
  if (!isAuthLive()) return mock.getInvitation(token);
  if (!token) return Promise.reject(new AuthError('invitation_not_found'));
  const unknown = AUTH_TEXT.invitation.unknown;
  return Promise.resolve({
    token,
    email: '',
    name: '',
    institutionName: unknown.institution,
    institutionShortName: '',
    roleLabel: '',
    scope: '',
  });
};

export const activateInvitation = (token: string, password: string): Promise<InvitationResult> =>
  isAuthLive() ? live.acceptInvitation(token, password) : mock.activateInvitation(token, password);

/** Whether authenticator setup can start: a platform invitation (live) or a pending sign-in (mock). */
export const hasPendingSetup = (): boolean => (isAuthLive() ? live.hasPendingSetup() : Boolean(mock.getPendingPlatformEmail()));

export const startAuthenticatorSetup = (): Promise<AuthenticatorSetup> =>
  isAuthLive()
    ? live.startAuthenticatorSetup()
    : Promise.resolve({ manualKey: AUTH_TEXT.mfaSetup.manualKey, provisioningUri: '' });

export const confirmAuthenticatorSetup = (code: string): Promise<SignedIn> =>
  isAuthLive() ? live.confirmAuthenticatorSetup(code) : mock.verifyPlatformCode(code, 'app');
