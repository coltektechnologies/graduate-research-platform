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
  AuthenticatorSetup,
  InstitutionSignInResult,
  InvitationDetails,
  InvitationResult,
  MfaMethod,
  PlatformSignInResult,
  SignedIn,
  TenantBranding,
} from "../types";
import { AUTH_TEXT } from "../content/auth";
import { AuthError } from "./errors";
import * as live from "./live/auth";
import { APP_CONFIG } from "@/shared/config/app";

/** Sign in uses the real backend whenever mocks are off (VITE_ENABLE_MOCKS=false). */
const isAuthLive = (): boolean => !APP_CONFIG.useMocks;

/*
 * Each service calls the real backend when mocks are off
 * (VITE_ENABLE_MOCKS=false) and the mock data otherwise.
 */
export { AuthError, isAuthError } from "./errors";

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

const lookupAccountByEmail = findAccountByEmail;
const institutions = institutionsTable as {
  list: () => readonly MockInstitution[];
  get: (id: string) => MockInstitution;
};
const mockConfig = MOCK_CONFIG as MockConfig;
const mockInvitations = MOCK_INVITATIONS as readonly MockInvitation[];
const suspendedEmails = MOCK_SUSPENDED_EMAILS as readonly string[];
const runQuery = mockQuery;
const runMutation = mockMutation;
const authSessionStore = sessionStore as {
  setUser: (user: SessionUser) => void;
};

const MAX_CODE_ATTEMPTS = 3;
const CODE_PATTERN = /^\d{6}$/;
const RECOVERY_PATTERN = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const RECOVERY_CODE_COUNT = 8;
const RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Platform account waiting for its second step. */
let pending: {
  user: SessionUser;
  attempts: number;
  emailCodeSent: boolean;
} | null = null;

/** Recovery codes already used in this browser session. Each code works once. */
const usedRecoveryCodes = new Set<string>();

/** Normalises a recovery code to "ABCD-EFGH". */
export const formatRecoveryCode = (value: string): string => {
  const clean = value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 8);
  return clean.length > 4 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : clean;
};

const randomRecoveryCode = (): string => {
  const values = new Uint32Array(8);
  crypto.getRandomValues(values);
  return formatRecoveryCode(
    Array.from(
      values,
      (value) => RECOVERY_ALPHABET[value % RECOVERY_ALPHABET.length],
    ).join(""),
  );
};

/** Hides most of an email address, e.g. "k•••@coltektechnologies.io". */
const maskEmail = (email: string): string => {
  const [name = "", domain = ""] = email.split("@");
  return `${name.charAt(0)}•••@${domain}`;
};

export const getPendingPlatformEmail = (): string | null =>
  isAuthLive() ? live.getPendingEmail() : (pending?.user.email ?? null);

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
  /** Institution key from the sign-in link. Needed for student accounts. */
  institutionKey?: string | null;
}

/** Institution users sign in here. Platform accounts are sent to platform sign in. */
export const signInToInstitution = ({
  email,
  password,
  institutionKey = null,
}: Credentials): Promise<InstitutionSignInResult> =>
  isAuthLive()
    ? live.signInToInstitution(email, password, institutionKey)
    : runMutation(() => {
        if (suspendedEmails.includes(email.trim().toLowerCase()))
          throw new AuthError("account_suspended");
        const account = lookupAccountByEmail(email);
        if (!account || password.length < mockConfig.minPasswordLength)
          throw new AuthError("invalid_credentials");
        if (isPlatformRole(account.role))
          throw new AuthError("platform_account");
        authSessionStore.setUser(account);
        return { role: account.role };
      });

/** First step of platform sign in. A second factor is always required afterwards. */
export const signInToPlatform = ({
  email,
  password,
}: Credentials): Promise<PlatformSignInResult> =>
  isAuthLive()
    ? live.signInToPlatform(email, password)
    : runMutation(() => {
        const account = lookupAccountByEmail(email);
        if (!account || password.length < mockConfig.minPasswordLength)
          throw new AuthError("invalid_credentials");
        if (!isPlatformRole(account.role))
          throw new AuthError("tenant_account");
        pending = { user: account, attempts: 0, emailCodeSent: false };
        return {
          next: account.mfaEnabled ? "verify" : "setup",
          email: account.email,
        };
      });

/** Second step of platform sign in, for both first-time setup and returning users. */
export const verifyPlatformCode = (
  code: string,
  method: MfaMethod = "app",
): Promise<SignedIn> =>
  isAuthLive()
    ? live.verifyAuthenticatorCode(code)
    : runMutation(() => {
        if (!pending) throw new AuthError("session_expired");
        if (pending.attempts >= MAX_CODE_ATTEMPTS)
          throw new AuthError("rate_limited");
        if (method === "email" && !pending.emailCodeSent)
          throw new AuthError("code_not_sent");
        const clean =
          method === "recovery"
            ? formatRecoveryCode(code)
            : code.replace(/\s/g, "");
        if (method === "recovery" && usedRecoveryCodes.has(clean))
          throw new AuthError("recovery_code_used");
        const valid =
          method === "recovery"
            ? RECOVERY_PATTERN.test(clean)
            : CODE_PATTERN.test(clean);
        if (!valid || clean === mockConfig.rejectedCode) {
          pending.attempts += 1;
          throw new AuthError(
            pending.attempts >= MAX_CODE_ATTEMPTS
              ? "rate_limited"
              : "invalid_code",
          );
        }
        if (method === "recovery") usedRecoveryCodes.add(clean);
        const user: SessionUser = { ...pending.user, mfaEnabled: true };
        pending = null;
        authSessionStore.setUser(user);
        return { role: user.role };
      });

/** Sends a one-time code to the pending account's registered email. */
export const sendPlatformEmailCode = (): Promise<{ sentTo: string }> =>
  runMutation(() => {
    if (!pending) throw new AuthError("session_expired");
    pending.emailCodeSent = true;
    return { sentTo: maskEmail(pending.user.email) };
  });

/** Single-use recovery codes, shown once after authenticator setup. */
export const createRecoveryCodes = (): Promise<string[]> =>
  runMutation(() =>
    Array.from({ length: RECOVERY_CODE_COUNT }, randomRecoveryCode),
  );

/** Attempts left on the mock code check. The backend reports its own limit as rate_limited. */
export const remainingCodeAttempts = (): number =>
  isAuthLive()
    ? MAX_CODE_ATTEMPTS
    : MAX_CODE_ATTEMPTS - (pending?.attempts ?? 0);

/** Always resolves, so the screen never reveals whether an account exists. */
export const requestPasswordReset = (
  email: string,
  institutionKey: string | null = null,
): Promise<{ email: string }> =>
  isAuthLive()
    ? live.requestPasswordReset(email, institutionKey)
    : runMutation(() => ({ email: email.trim() }));

export const resetPassword = (password: string, code = ""): Promise<void> =>
  isAuthLive()
    ? live.resetPassword(password, code)
    : runMutation(() => {
        if (password.length < 12) throw new AuthError("invalid_credentials");
      });

export const getInvitation = (
  token: string | null,
): Promise<InvitationDetails> =>
  isAuthLive()
    ? liveInvitation(token)
    : runQuery(() => {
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
): Promise<InvitationResult> =>
  isAuthLive()
    ? live.acceptInvitation(token, password)
    : runMutation(() => {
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

/**
 * The backend does not share invitation details before acceptance, so live
 * mode returns only the token and the screen hides the details box.
 */
const liveInvitation = (token: string | null): Promise<InvitationDetails> =>
  token
    ? Promise.resolve({
        token,
        email: "",
        name: "",
        institutionName: AUTH_TEXT.invitation.unknown.institution,
        institutionShortName: "",
        roleLabel: "",
        scope: "",
      })
    : Promise.reject(new AuthError("invitation_not_found"));

/** Second step of institution sign in, when the institution asks for an emailed code. */
export const verifyInstitutionEmailCode = (code: string): Promise<SignedIn> =>
  isAuthLive()
    ? live.verifyInstitutionEmailCode(code)
    : Promise.reject(new AuthError("session_expired"));

export const resendInstitutionEmailCode = (): Promise<void> =>
  isAuthLive() ? live.resendInstitutionEmailCode() : Promise.resolve();

/** The backend sends a 6-digit recovery code by email; mock data sends a link instead. */
export const recoveryUsesCode = (): boolean => isAuthLive();

export const hasRecoveryFlow = (): boolean =>
  isAuthLive() ? live.hasRecoveryFlow() : true;

/** Whether authenticator setup can start: a platform invitation (live) or a pending sign in (mock). */
export const hasPendingSetup = (): boolean =>
  isAuthLive() ? live.hasPendingSetup() : Boolean(pending);

export const startAuthenticatorSetup = (): Promise<AuthenticatorSetup> =>
  isAuthLive()
    ? live.startAuthenticatorSetup()
    : Promise.resolve({
        manualKey: AUTH_TEXT.mfaSetup.manualKey,
        provisioningUri: "",
      });

export const confirmAuthenticatorSetup = (code: string): Promise<SignedIn> =>
  isAuthLive()
    ? live.confirmAuthenticatorSetup(code)
    : verifyPlatformCode(code, "app");
