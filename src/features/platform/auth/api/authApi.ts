import { isPlatformRole } from "@/shared/config/roles";
import type { SessionUser } from "@/shared/types/platform";
import {
  findAccountByEmail,
  institutionsTable,
  MOCK_CONFIG,
  MOCK_INVITATIONS,
  MOCK_SUSPENDED_EMAILS,
  mockMutation,
  mockQuery,
  sessionStore,
} from "@/mocks";
import type {
  AuthErrorCode,
  InvitationDetails,
  PlatformSignInResult,
  SignedIn,
  TenantBranding,
} from "../types";

interface MockInstitution {
  id: string;
  tenantKey: string;
  name: string;
  shortName: string;
}

interface MockInvitation {
  token: string;
  email: string;
  name: string;
  institutionId: string;
  roleLabel: string;
  scope: string;
  expired: boolean;
}

interface MockConfig {
  minPasswordLength: number;
  rejectedCode: string;
}

const lookupAccountByEmail = findAccountByEmail as (
  email: string,
) => SessionUser | undefined;
const institutions = institutionsTable as {
  list: () => readonly MockInstitution[];
  get: (id: string) => MockInstitution;
};
const mockConfig = MOCK_CONFIG as MockConfig;
const mockInvitations = MOCK_INVITATIONS as readonly MockInvitation[];
const suspendedEmails = MOCK_SUSPENDED_EMAILS as readonly string[];
const runQuery = mockQuery as <T>(fn: () => T) => Promise<T>;
const runMutation = mockMutation as <T>(fn: () => T) => Promise<T>;
const authSessionStore = sessionStore as {
  setUser: (user: SessionUser) => void;
};

/** Error with a code the screens map to a message. */
export class AuthError extends Error {
  readonly code: AuthErrorCode;

  constructor(code: AuthErrorCode) {
    super(code);
    this.name = "AuthError";
    this.code = code;
  }
}

const MAX_CODE_ATTEMPTS = 3;
const CODE_PATTERN = /^\d{6}$/;

/** Platform account waiting for its second step. */
let pending: { user: SessionUser; attempts: number } | null = null;

export const getPendingPlatformEmail = (): string | null =>
  pending?.user.email ?? null;

/** Looks up the institution for sign-in screens. Resolves to null when none is known, so no school is assumed. */
export const getTenantBranding = (
  tenantKey: string | null,
): Promise<TenantBranding | null> =>
  runQuery(() => {
    const institution = tenantKey
      ? institutions.list().find((item) => item.tenantKey === tenantKey)
      : undefined;
    if (!institution) return null;
    return {
      tenantKey: institution.tenantKey,
      name: institution.name,
      shortName: institution.shortName,
    };
  });

export interface Credentials {
  email: string;
  password: string;
}

/** Institution users sign in here. Platform accounts are sent to platform sign in. */
export const signInToInstitution = ({
  email,
  password,
}: Credentials): Promise<SignedIn> =>
  runMutation(() => {
    if (suspendedEmails.includes(email.trim().toLowerCase()))
      throw new AuthError("account_suspended");
    const account = lookupAccountByEmail(email);
    if (!account || password.length < mockConfig.minPasswordLength)
      throw new AuthError("invalid_credentials");
    if (isPlatformRole(account.role)) throw new AuthError("platform_account");
    authSessionStore.setUser(account);
    return { role: account.role };
  });

/** First step of platform sign in. A second factor is always required afterwards. */
export const signInToPlatform = ({
  email,
  password,
}: Credentials): Promise<PlatformSignInResult> =>
  runMutation(() => {
    const account = lookupAccountByEmail(email);
    if (!account || password.length < mockConfig.minPasswordLength)
      throw new AuthError("invalid_credentials");
    if (!isPlatformRole(account.role)) throw new AuthError("tenant_account");
    pending = { user: account, attempts: 0 };
    return {
      next: account.mfaEnabled ? "verify" : "setup",
      email: account.email,
    };
  });

/** Second step of platform sign in, for both first-time setup and returning users. */
export const verifyPlatformCode = (code: string): Promise<SignedIn> =>
  runMutation(() => {
    if (!pending) throw new AuthError("session_expired");
    if (pending.attempts >= MAX_CODE_ATTEMPTS)
      throw new AuthError("rate_limited");
    const clean = code.replace(/\s/g, "");
    if (!CODE_PATTERN.test(clean) || clean === mockConfig.rejectedCode) {
      pending.attempts += 1;
      throw new AuthError(
        pending.attempts >= MAX_CODE_ATTEMPTS ? "rate_limited" : "invalid_code",
      );
    }
    const user: SessionUser = { ...pending.user, mfaEnabled: true };
    pending = null;
    authSessionStore.setUser(user);
    return { role: user.role };
  });

export const remainingCodeAttempts = (): number =>
  MAX_CODE_ATTEMPTS - (pending?.attempts ?? 0);

/** Always resolves, so the screen never reveals whether an account exists. */
export const requestPasswordReset = (
  email: string,
): Promise<{ email: string }> => runMutation(() => ({ email: email.trim() }));

export const resetPassword = (password: string): Promise<void> =>
  runMutation(() => {
    if (password.length < 12) throw new AuthError("invalid_credentials");
  });

export const getInvitation = (
  token: string | null,
): Promise<InvitationDetails> =>
  runQuery(() => {
    const invitation =
      mockInvitations.find((item) => item.token === token) ??
      mockInvitations.find((item) => !item.expired);
    if (!invitation) throw new AuthError("invitation_not_found");
    if (invitation.expired) throw new AuthError("invitation_expired");
    const institution = institutions.get(invitation.institutionId);
    return {
      token: invitation.token,
      email: invitation.email,
      name: invitation.name,
      institutionName: institution.name,
      institutionShortName: institution.shortName,
      roleLabel: invitation.roleLabel,
      scope: invitation.scope,
    };
  });

/** Activates an invitation and signs the new user in. */
export const activateInvitation = (
  token: string,
  password: string,
): Promise<SignedIn> =>
  runMutation(() => {
    const invitation = mockInvitations.find((item) => item.token === token);
    if (!invitation) throw new AuthError("invitation_not_found");
    if (invitation.expired) throw new AuthError("invitation_expired");
    if (password.length < 12) throw new AuthError("invalid_credentials");
    const institution = institutions.get(invitation.institutionId);
    authSessionStore.setUser({
      id: `usr_${invitation.token}`,
      name: invitation.name,
      email: invitation.email,
      role: "SUPERVISOR",
      context: institution.shortName,
      institutionId: institution.id,
      avatarUrl: null,
      unreadNotifications: 0,
      mfaEnabled: false,
    });
    return { role: "SUPERVISOR" };
  });

export const isAuthError = (error: unknown): error is AuthError =>
  error instanceof AuthError;
