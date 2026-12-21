import { APP_CONFIG } from '@/shared/config/app';
import { ApiError, apiClient, AUTH_ENDPOINTS, getActiveInstitutionId, ME_ENDPOINTS, setActiveInstitutionId } from '@/shared/api';
import type { RoleKey, SessionUser } from '@/shared/types/platform';
import { institutionRoleFor, platformRoleFor } from './roles';
import type { ContextsResponse, InstitutionContext, MeResponse, ProfileResponse } from './types';

/** Thrown when a signed-in account has no workspace the app can open. */
export class NoWorkspaceError extends Error {
  constructor() {
    super('No workspace is available for this account.');
    this.name = 'NoWorkspaceError';
  }
}

const isSignedOut = (error: unknown) =>
  error instanceof ApiError && (error.status === 401 || error.code === 'AUTHENTICATION_REQUIRED' || error.code === 'SESSION_EXPIRED');

/** Display name: official record, then preferred name, then the part of the email before "@". */
const displayName = (profile: ProfileResponse | null, email: string): string =>
  profile?.official?.officialName ?? profile?.preferredName ?? email.split('@')[0] ?? email;

const readProfile = (institutionId: string | null): Promise<ProfileResponse | null> =>
  apiClient
    .get<ProfileResponse>(ME_ENDPOINTS.profile, { institution: institutionId ?? false })
    .catch(() => null);

/** The tab's saved institution if it is still eligible, otherwise the first one with a known workspace. */
const chooseInstitution = (contexts: InstitutionContext[]): { context: InstitutionContext; role: RoleKey } | null => {
  const saved = getActiveInstitutionId();
  const ordered = [...contexts].sort((a, b) => Number(b.institutionId === saved) - Number(a.institutionId === saved));
  for (const context of ordered) {
    const role = institutionRoleFor(context.roles.map((item) => item.key));
    if (role) return { context, role };
  }
  return null;
};

/**
 * Builds the signed-in user from the backend: session, eligible workspaces,
 * the chosen institution and the profile name. Resolves to null when signed out.
 */
export async function loadSessionUser(): Promise<SessionUser | null> {
  try {
    await apiClient.get(AUTH_ENDPOINTS.session);
  } catch (error) {
    if (isSignedOut(error)) return null;
    throw error;
  }

  const [me, contexts] = await Promise.all([
    apiClient.get<MeResponse>(ME_ENDPOINTS.me),
    apiClient.get<ContextsResponse>(ME_ENDPOINTS.contexts),
  ]);

  const platformRole = contexts.platformContext ? platformRoleFor(contexts.platformContext.roles.map((item) => item.key)) : null;
  if (platformRole) {
    setActiveInstitutionId(null);
    const profile = await readProfile(null);
    return {
      id: me.actor.id,
      name: displayName(profile, me.actor.email),
      email: me.actor.email,
      role: platformRole,
      context: APP_CONFIG.operator,
      institutionId: null,
      avatarUrl: null,
      unreadNotifications: 0,
      mfaEnabled: true,
    };
  }

  const chosen = chooseInstitution(contexts.contexts);
  if (!chosen) throw new NoWorkspaceError();
  setActiveInstitutionId(chosen.context.institutionId);
  const profile = await readProfile(chosen.context.institutionId);

  return {
    id: me.actor.id,
    name: displayName(profile, me.actor.email),
    email: me.actor.email,
    role: chosen.role,
    context: chosen.context.displayName,
    institutionId: chosen.context.institutionId,
    avatarUrl: null,
    unreadNotifications: 0,
    mfaEnabled: me.actor.accountType === 'platform_privileged',
  };
}

/** Ends the backend session. Always clears this tab's institution choice. */
export async function endSession(): Promise<void> {
  try {
    await apiClient.post(AUTH_ENDPOINTS.logout);
  } finally {
    setActiveInstitutionId(null);
  }
}
