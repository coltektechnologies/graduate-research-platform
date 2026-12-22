import { ApiError, clearInstitutionId, ENDPOINTS, gale, getInstitutionId, setInstitutionId } from '@/shared/api';
import { APP_CONFIG } from '@/shared/config/app';
import type { RoleKey, SessionUser } from '@/shared/types/platform';
import { institutionRoleFor, platformRoleFor } from './roles';
import type { ContextsResponse, InstitutionContext, MeResponse, ProfileResponse } from './types';

const AUTH = ENDPOINTS.platform.auth;
const ACCOUNT = ENDPOINTS.platform.account;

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
  gale<ProfileResponse>(ACCOUNT.profile, { institutionId }).catch(() => null);

/** The tab's saved institution if it is still eligible, otherwise the first one with a known workspace. */
const chooseInstitution = (contexts: InstitutionContext[]): { context: InstitutionContext; role: RoleKey } | null => {
  const saved = getInstitutionId();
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
    await gale(AUTH.session);
  } catch (error) {
    if (isSignedOut(error)) return null;
    throw error;
  }

  const [me, contexts] = await Promise.all([gale<MeResponse>(ACCOUNT.me), gale<ContextsResponse>(ACCOUNT.contexts)]);

  const platformRole = contexts.platformContext ? platformRoleFor(contexts.platformContext.roles.map((item) => item.key)) : null;
  if (platformRole) {
    clearInstitutionId();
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
  if (!chosen) {
    // Close the backend session too, so the account is not left signed in without a workspace.
    await endSession().catch(() => undefined);
    throw new NoWorkspaceError();
  }
  setInstitutionId(chosen.context.institutionId);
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
    await gale(AUTH.signOut, { method: 'POST' });
  } finally {
    clearInstitutionId();
  }
}
