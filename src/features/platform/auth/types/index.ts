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
  | 'recovery_code_used';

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
