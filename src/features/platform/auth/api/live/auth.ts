import { ApiError, ENDPOINTS, gale } from '@/shared/api';
import type {
  AuthenticatorSetup,
  AuthErrorCode,
  InstitutionSignInResult,
  InvitationResult,
  PlatformSignInResult,
  SignedIn,
} from '@/features/platform/auth/types';
import { AuthError } from '../errors';
import { endSession, loadSessionUser, NoWorkspaceError } from './session';
import type { AuthUser, InvitationResponse, LoginResponse } from './types';
import { sessionStore } from '@/shared/session/sessionStore';

const AUTH = ENDPOINTS.platform.auth;

/*
 * Steps between screens (challenge ids, recovery flows, setup tokens) are kept
 * per tab in session storage, so a refresh does not lose them. They are short
 * lived on the backend and never contain a password or a session.
 */
const PENDING_KEY = 'rts.auth.pending';

interface Pending {
  email?: string;
  challengeId?: string;
  loginFlow?: string;
  recoveryFlow?: string;
  setupToken?: string;
}

const readPending = (): Pending => {
  try {
    return JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? '{}') as Pending;
  } catch {
    return {};
  }
};

const writePending = (next: Pending) => {
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable: the step must be completed without refreshing.
  }
};

const updatePending = (patch: Partial<Pending>) => writePending({ ...readPending(), ...patch });

const clearPending = () => writePending({});

/** Backend error codes mapped to the messages the screens already know. */
const ERROR_MAP: Record<string, AuthErrorCode> = {
  INVALID_CREDENTIALS: 'invalid_credentials',
  RATE_LIMITED: 'rate_limited',
  INVALID_MFA_CODE: 'invalid_code',
  // The backend uses one code for a wrong code and an expired step; the screen offers both retry and start again.
  INVALID_MFA_CHALLENGE: 'invalid_code',
  INVALID_VERIFICATION_CHALLENGE: 'invalid_code',
  ACCOUNT_UNAVAILABLE: 'account_unavailable',
  CSRF_VALIDATION_FAILED: 'origin_not_allowed',
  AUTHENTICATION_REQUIRED: 'session_expired',
  SESSION_EXPIRED: 'session_expired',
};

/** Turns any failure into an AuthError the screens can show. */
const toAuthError = (
  error: unknown,
  fallback: AuthErrorCode = 'service_unavailable',
  overrides: Record<string, AuthErrorCode> = {},
): AuthError => {
  if (error instanceof AuthError) return error;
  if (error instanceof NoWorkspaceError) return new AuthError('no_workspace');
  if (error instanceof ApiError) return new AuthError(overrides[error.code] ?? ERROR_MAP[error.code] ?? fallback);
  return new AuthError(fallback);
};

const run = async <T>(
  task: () => Promise<T>,
  fallback?: AuthErrorCode,
  overrides?: Record<string, AuthErrorCode>,
): Promise<T> => {
  try {
    return await task();
  } catch (error) {
    throw toAuthError(error, fallback, overrides);
  }
};

/** Loads the signed-in user into the app session and returns their role. */
const startSession = async (): Promise<SignedIn> => {
  const user = await loadSessionUser();
  if (!user) throw new AuthError('session_expired');
  sessionStore.setUser(user);
  clearPending();
  return { role: user.role };
};

const login = (email: string, password: string, institutionKey?: string) =>
  gale<LoginResponse>(AUTH.signIn, {
    method: 'POST',
    body: { email: email.trim(), password, ...(institutionKey ? { institutionKey } : {}) },
  });

const isPrivileged = (user: AuthUser) => user.assuranceProfile === 'platform_privileged';

/**
 * Institution sign in. Staff accounts are global; student accounts belong to
 * one institution, so a failed global attempt is retried with the institution key.
 */
export const signInToInstitution = (email: string, password: string, institutionKey: string | null): Promise<InstitutionSignInResult> =>
  run(async () => {
    let result: LoginResponse;
    try {
      result = await login(email, password);
    } catch (error) {
      const retry = institutionKey && error instanceof ApiError && error.code === 'INVALID_CREDENTIALS';
      if (!retry) throw error;
      result = await login(email, password, institutionKey);
    }
    if (result.status === 'mfa_required') throw new AuthError('platform_account');
    if (result.status === 'email_verification_required') {
      writePending({ email: email.trim(), loginFlow: result.flow });
      return { next: 'email_code', email: email.trim() };
    }
    if (isPrivileged(result.user)) {
      await endSession();
      throw new AuthError('platform_account');
    }
    return startSession();
  }, 'invalid_credentials');

/** Second step of institution sign in, when the institution asks for an emailed code. */
export const verifyInstitutionEmailCode = (code: string): Promise<SignedIn> =>
  run(async () => {
    const { loginFlow } = readPending();
    if (!loginFlow) throw new AuthError('session_expired');
    await gale(AUTH.verifyEmailCode, { method: 'POST', body: { flow: loginFlow, code: code.replace(/\s/g, '') } });
    return startSession();
  }, 'invalid_code');

/** Asks for another sign-in code. The backend answers the same way whether or not one is sent. */
export const resendInstitutionEmailCode = (): Promise<void> =>
  run(async () => {
    const { loginFlow } = readPending();
    if (!loginFlow) throw new AuthError('session_expired');
    await gale(AUTH.resendCode, { method: 'POST', body: { flow: loginFlow } });
  });

/** First step of platform sign in. Privileged accounts always continue to the authenticator step. */
export const signInToPlatform = (email: string, password: string): Promise<PlatformSignInResult> =>
  run(async () => {
    const result = await login(email, password);
    if (result.status === 'mfa_required') {
      writePending({ email: email.trim(), challengeId: result.challengeId });
      return { next: 'verify', email: email.trim() };
    }
    if (result.status === 'authenticated') await endSession();
    throw new AuthError('tenant_account');
  }, 'invalid_credentials');

export const getPendingEmail = (): string | null => readPending().email ?? null;

/** Second step of platform sign in, with the current code from the authenticator app. */
export const verifyAuthenticatorCode = (code: string): Promise<SignedIn> =>
  run(async () => {
    const { challengeId } = readPending();
    if (!challengeId) throw new AuthError('session_expired');
    await gale(AUTH.verifyMfa, { method: 'POST', body: { challengeId, code: code.replace(/\s/g, '') } });
    return startSession();
  }, 'invalid_code');

/** Starts password recovery. Always succeeds, so the screen never reveals whether an account exists. */
export const requestPasswordReset = (email: string, institutionKey: string | null): Promise<{ email: string }> =>
  run(async () => {
    const result = await gale<{ flow: string }>(AUTH.forgotPassword, {
      method: 'POST',
      body: { email: email.trim(), ...(institutionKey ? { institutionKey } : {}) },
    });
    updatePending({ email: email.trim(), recoveryFlow: result.flow });
    return { email: email.trim() };
  });

export const hasRecoveryFlow = (): boolean => Boolean(readPending().recoveryFlow);

/** Sets a new password with the 6-digit code from the recovery email. */
export const resetPassword = (password: string, code: string): Promise<void> =>
  run(async () => {
    const { recoveryFlow } = readPending();
    if (!recoveryFlow) throw new AuthError('session_expired');
    await gale(AUTH.resetPassword, {
      method: 'POST',
      body: { flow: recoveryFlow, code: code.replace(/\s/g, ''), newPassword: password },
    });
    clearPending();
  }, 'invalid_code');

/** Accepts an invitation with a new password. Platform staff continue to authenticator setup. */
export const acceptInvitation = (token: string, password: string): Promise<InvitationResult> =>
  run(async () => {
    const result = await gale<InvitationResponse>(AUTH.acceptInvitation, { method: 'POST', body: { token, password } });
    if (result.status === 'mfa_setup_required') {
      writePending({ setupToken: result.setupToken });
      return { next: 'mfa_setup' };
    }
    if (result.status === 'invitation_declined') throw new AuthError('invitation_not_found');
    if (result.status === 'academic_registered') {
      // Directory registration only: there may be no session to start. Signing in comes later.
      try {
        return await startSession();
      } catch {
        return { next: 'registered' };
      }
    }
    return startSession();
  }, 'invitation_expired', { INVALID_VERIFICATION_CHALLENGE: 'invitation_expired', BAD_REQUEST: 'invitation_not_found' });

export const hasPendingSetup = (): boolean => Boolean(readPending().setupToken);

/*
 * The setup request runs once per setup token, even if the screen asks twice,
 * so the key shown always matches the one the backend will accept.
 */
let setupRequest: { token: string; result: Promise<AuthenticatorSetup> } | null = null;

/** Reads the authenticator setup key. The key is kept in memory for this screen only, never stored. */
export const startAuthenticatorSetup = (): Promise<AuthenticatorSetup> => {
  const { setupToken } = readPending();
  if (!setupToken) return Promise.reject(new AuthError('session_expired'));
  if (setupRequest?.token !== setupToken) {
    const result = run(async () => {
      const { provisioningUri } = await gale<{ provisioningUri: string }>(AUTH.setupMfa, { method: 'POST', body: { setupToken } });
      const secret = new URL(provisioningUri).searchParams.get('secret') ?? '';
      return { provisioningUri, manualKey: secret.replace(/(.{4})/g, '$1 ').trim() };
    });
    setupRequest = { token: setupToken, result };
  }
  return setupRequest.result;
};

/** Confirms the authenticator with its first code and starts the session. */
export const confirmAuthenticatorSetup = (code: string): Promise<SignedIn> =>
  run(async () => {
    const { setupToken } = readPending();
    if (!setupToken) throw new AuthError('session_expired');
    await gale(AUTH.confirmMfa, { method: 'POST', body: { setupToken, code: code.replace(/\s/g, '') } });
    setupRequest = null;
    return startSession();
  }, 'invalid_code');

/** Signs out of the backend and the app. */
export const signOut = async (): Promise<void> => {
  try {
    await endSession();
  } finally {
    clearPending();
    sessionStore.setUser(null);
  }
};
