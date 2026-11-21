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
  | 'session_expired';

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

export interface PasswordStrength {
  /** 0 (too weak) to 4 (strong). */
  score: 0 | 1 | 2 | 3 | 4;
}
