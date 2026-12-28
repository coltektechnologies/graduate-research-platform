import type { RoleKey } from '@/shared/types/platform';

export type AuthErrorCode =
  | 'invalid_credentials'
  | 'platform_account'
  | 'tenant_account'
  | 'account_suspended'
  | 'invalid_code'
  | 'rate_limited'
  | 'invitation_expired'
  | 'invitation_not_found'
  | 'session_expired'
  | 'code_not_sent'
  | 'recovery_code_used'
  | 'account_unavailable'
  | 'origin_not_allowed'
  | 'no_workspace'
  | 'service_unavailable';

/** Ways a platform user can complete the second sign-in step. */
export type MfaMethod = 'app' | 'email' | 'recovery';

/** Institution details shown on institution sign-in screens. */
export interface TenantBranding {
  tenantKey: string;
  name: string;
  shortName: string;
}

export interface InvitationDetails {
  token: string;
  email: string;
  name: string;
  institutionName: string;
  institutionShortName: string;
  roleLabel: string;
  scope: string;
}

/** Second step required after a platform password check. */
export type PlatformNextStep = 'verify' | 'setup';

export interface PlatformSignInResult {
  next: PlatformNextStep;
  email: string;
}

export interface SignedIn {
  role: RoleKey;
}

/** Institution sign in either finishes, or asks for the code emailed to the user. */
export type InstitutionSignInResult = SignedIn | { next: 'email_code'; email: string };

/** Second step for a privileged invitation: authenticator setup. */
export type InvitationResult = SignedIn | { next: 'mfa_setup' } | { next: 'registered' };

/** Details for authenticator setup: the key typed into the app, and the full link for a QR code. */
export interface AuthenticatorSetup {
  manualKey: string;
  provisioningUri: string;
}
