import type { Capability } from '@/shared/types/platform';

/* Backend shapes used by sign-in, as published in the API contract. */

export type AssuranceProfile = 'ordinary' | 'platform_privileged';

export interface AuthUser {
  id: string;
  status: 'active' | 'pending_activation' | 'suspended';
  assuranceProfile: AssuranceProfile;
  email?: string;
}

export type LoginResponse =
  | { status: 'authenticated'; user: AuthUser }
  | { status: 'mfa_required'; challengeId: string; expiresAt: string }
  | { status: 'email_verification_required'; flow: string; expiresAt: string };

export type InvitationResponse =
  | { status: 'active'; user: AuthUser }
  | { status: 'invitation_declined' }
  | { status: 'membership_active'; institutionId: string; membershipId: string }
  /** External academic registered in the directory ahead of any examination; no session is issued. */
  | { status: 'academic_registered'; institutionId: string; academicId: string }
  | { status: 'mfa_setup_required'; setupToken: string; expiresAt: string };

export interface RoleRef {
  key: string;
  label: string;
}

export interface InstitutionContext {
  kind: 'institution';
  institutionId: string;
  membershipId: string;
  displayName: string;
  roles: RoleRef[];
  capabilities?: Capability[];
}

export interface PlatformContext {
  kind: 'platform';
  roles: RoleRef[];
  capabilities?: string[];
}

export interface ContextsResponse {
  contexts: InstitutionContext[];
  platformContext: PlatformContext | null;
  page?: { count: number; hasNextPage: boolean; nextCursor: string | null };
}

export interface MeResponse {
  actor: { id: string; email: string; accountType: AssuranceProfile };
  context: InstitutionContext | null;
}

export interface ProfileResponse {
  preferredName: string | null;
  official: { officialName: string } | null;
}
