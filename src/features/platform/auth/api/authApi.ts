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

export { AuthError, isAuthError } from "./errors";

const MAX_CODE_ATTEMPTS = 3;

/** Normalises a recovery code to "ABCD-EFGH". */
export const formatRecoveryCode = (value: string): string => {
  const clean = value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 8);
  return clean.length > 4 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : clean;
};

export const getPendingPlatformEmail = (): string | null =>
  live.getPendingEmail();

/**
 * Institution name for sign-in screens. The backend has no public lookup by institution key,
 * so no school is assumed and the screens show the neutral sign-in.
 */
export const getTenantBranding = (_tenantKey: string | null): Promise<TenantBranding | null> => Promise.resolve(null);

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
  live.signInToInstitution(email, password, institutionKey);

/** First step of platform sign in. A second factor is always required afterwards. */
export const signInToPlatform = ({
  email,
  password,
}: Credentials): Promise<PlatformSignInResult> =>
  live.signInToPlatform(email, password);

/** Second step of platform sign in, for both first-time setup and returning users. */
export const verifyPlatformCode = (
  code: string,
  _method: MfaMethod = "app",
): Promise<SignedIn> =>
  live.verifyAuthenticatorCode(code);

/** Email codes for platform staff are not offered by the backend (AUTH_FEATURES.platformEmailCode is off). */
export const sendPlatformEmailCode = (): Promise<{ sentTo: string }> => Promise.reject(new AuthError("code_not_sent"));

/** The backend issues no recovery codes, so none are made up here (AUTH_FEATURES.recoveryCodes is off). */
export const createRecoveryCodes = (): Promise<string[]> => Promise.resolve([]);

/** The backend reports its own attempt limit as rate_limited; this is the hint shown before that. */
export const remainingCodeAttempts = (): number => MAX_CODE_ATTEMPTS;

/** Always resolves, so the screen never reveals whether an account exists. */
export const requestPasswordReset = (
  email: string,
  institutionKey: string | null = null,
): Promise<{ email: string }> =>
  live.requestPasswordReset(email, institutionKey);

export const resetPassword = (password: string, code = ""): Promise<void> =>
  live.resetPassword(password, code);

export const getInvitation = (
  token: string | null,
): Promise<InvitationDetails> =>
  liveInvitation(token);

/** Activates an invitation and signs the new user in. */
export const activateInvitation = (
  token: string,
  password: string,
): Promise<InvitationResult> =>
  live.acceptInvitation(token, password);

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
  live.verifyInstitutionEmailCode(code);

export const resendInstitutionEmailCode = (): Promise<void> =>
  live.resendInstitutionEmailCode();

/** The backend sends a 6-digit recovery code by email. */
export const recoveryUsesCode = (): boolean => true;

export const hasRecoveryFlow = (): boolean =>
  live.hasRecoveryFlow();

/** Whether authenticator setup can start: a pending platform invitation. */
export const hasPendingSetup = (): boolean =>
  live.hasPendingSetup();

export const startAuthenticatorSetup = (): Promise<AuthenticatorSetup> =>
  live.startAuthenticatorSetup();

export const confirmAuthenticatorSetup = (code: string): Promise<SignedIn> =>
  live.confirmAuthenticatorSetup(code);
