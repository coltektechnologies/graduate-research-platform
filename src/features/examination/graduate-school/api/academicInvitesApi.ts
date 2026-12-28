import { ENDPOINTS, gale } from '@/shared/api';
import type { AccessScope, Capability } from '@/shared/types/platform';

/*
 * Inviting academics into the directory (December 2026 API update).
 *
 *   POST /institution-users/invitations  { purpose: 'academic', affiliation, email, recipientName, scope, profile? }
 *
 * Internal: acceptance creates an affiliation and an active membership, without a personnel role.
 * External: advance registration creates a directory affiliation, without a membership or thesis access.
 * The issuer needs academic.internal_invite or academic.external_invite for the scope, and recent verification.
 * The backend emails the invitation; it expires after 72 hours.
 */

export type Affiliation = 'internal' | 'external';

export interface AcademicInviteInput {
  affiliation: Affiliation;
  email: string;
  recipientName: string;
  scope: AccessScope;
  profile?: { title?: string; specialization?: string; organizationLabel?: string };
}

const CAPABILITY: Record<Affiliation, string> = {
  internal: 'academic.internal_invite',
  external: 'academic.external_invite',
};

/** Scopes where this person may invite academics with the given affiliation, without duplicates. */
export function inviteScopes(capabilities: readonly Capability[], affiliation: Affiliation): AccessScope[] {
  const seen = new Set<string>();
  return capabilities
    .filter((grant) => grant.capability === CAPABILITY[affiliation])
    .map((grant) => grant.scope)
    .filter((scope) => {
      const key = scope.kind === 'institution' ? 'institution' : `${scope.kind}:${scope.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

/** True when this person may invite academics of either affiliation somewhere. */
export const canInviteAcademics = (capabilities: readonly Capability[]): boolean =>
  capabilities.some((grant) => grant.capability === CAPABILITY.internal || grant.capability === CAPABILITY.external);

const clean = (profile: AcademicInviteInput['profile']) => {
  const entries = Object.entries(profile ?? {})
    .map(([key, value]) => [key, value?.trim()] as const)
    .filter(([, value]) => Boolean(value));
  return entries.length ? Object.fromEntries(entries) : undefined;
};

export const inviteAcademic = (institutionId: string, input: AcademicInviteInput, idempotencyKey: string) =>
  gale<unknown>(ENDPOINTS.platform.institutionAdmin.userInvitations, {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      purpose: 'academic',
      affiliation: input.affiliation,
      email: input.email.trim().toLowerCase(),
      recipientName: input.recipientName.trim(),
      scope: input.scope,
      profile: clean(input.profile),
    },
  });
