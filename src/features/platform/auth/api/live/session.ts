import { ApiError, clearInstitutionId, ENDPOINTS, gale, getInstitutionId, setInstitutionId } from '@/shared/api';
import { APP_CONFIG } from '@/shared/config/app';
import type { AccessSummary, RoleKey, SessionUser, WorkspaceOption } from '@/shared/types/platform';
import { institutionWorkspacesFor, platformRoleFor, ROLE_PRIORITY } from './roles';
import type { ContextsResponse, InstitutionContext, MeResponse, PlatformContext, ProfileResponse } from './types';

const AUTH = ENDPOINTS.platform.auth;
const ACCOUNT = ENDPOINTS.platform.account;
const WORKSPACE_KEY = APP_CONFIG.storageKeys.workspace;

/** Thrown when a signed-in account has no workspace the app can open. */
export class NoWorkspaceError extends Error {
  constructor() {
    super('No workspace is available for this account.');
    this.name = 'NoWorkspaceError';
  }
}

const isSignedOut = (error: unknown) =>
  error instanceof ApiError && (error.status === 401 || error.code === 'AUTHENTICATION_REQUIRED' || error.code === 'SESSION_EXPIRED');

// ------------------------------------------------------------ tab workspace

/** The workspace this tab chose, kept per tab like the institution id. */
export const getStoredWorkspace = (): string | null => sessionStorage.getItem(WORKSPACE_KEY);
const storeWorkspace = (id: string) => sessionStorage.setItem(WORKSPACE_KEY, id);
const clearStoredWorkspace = () => sessionStorage.removeItem(WORKSPACE_KEY);

// ------------------------------------------------------------ discovery

interface Page<T> {
  items: T[];
}

/** Reads every page of GET /me/contexts. The platform context arrives on the first page. */
async function readContexts(): Promise<{ contexts: InstitutionContext[]; platform: PlatformContext | null }> {
  const contexts: InstitutionContext[] = [];
  let platform: PlatformContext | null = null;
  let cursor: string | undefined;
  for (let page = 0; page < 10; page += 1) {
    const result = await gale<ContextsResponse>(ACCOUNT.contexts, { query: { limit: 100, cursor } });
    contexts.push(...result.contexts);
    platform ??= result.platformContext;
    if (!result.page?.hasNextPage || !result.page.nextCursor) break;
    cursor = result.page.nextCursor;
  }
  return { contexts, platform };
}

const hasRows = async (path: string, institutionId: string | null): Promise<boolean> => {
  try {
    const page = await gale<Page<unknown>>(path, { institutionId, query: { limit: 1 } });
    return page.items.length > 0;
  } catch {
    return false;
  }
};

/**
 * Students and supervisors hold a membership without an officer role. The
 * backend shows a student their own profile on GET /students, so a visible
 * profile means a student; otherwise the member works as an academic.
 */
const relationshipRole = async (institutionId: string): Promise<RoleKey> =>
  (await hasRows(ENDPOINTS.lifecycle.students.list, institutionId)) ? 'STUDENT' : 'SUPERVISOR';

/** External examiners are global academics: their work is listed without an institution header. */
const isExternalExaminer = async (): Promise<boolean> => {
  const [assignments, invitations] = await Promise.all([
    hasRows(ENDPOINTS.examination.externalAssignments.list, null),
    hasRows(ENDPOINTS.examination.externalInvitations.list, null),
  ]);
  return assignments || invitations;
};

interface Candidate {
  option: WorkspaceOption;
  access: AccessSummary;
}

const institutionAccess = (context: InstitutionContext): AccessSummary => ({
  roles: context.roles.map((role) => role.key),
  capabilities: context.capabilities ?? [],
  platformCapabilities: [],
});

/** Every workspace the person can open, highest priority first. */
async function discoverWorkspaces(me: MeResponse): Promise<Candidate[]> {
  const { contexts, platform } = await readContexts();
  const candidates: Candidate[] = [];

  const platformRole = platform ? platformRoleFor(platform.roles.map((role) => role.key)) : null;
  if (platform && platformRole) {
    candidates.push({
      option: { id: 'platform', role: platformRole, institutionId: null, label: APP_CONFIG.operator },
      access: { roles: platform.roles.map((role) => role.key), capabilities: [], platformCapabilities: platform.capabilities ?? [] },
    });
  }

  for (const context of contexts) {
    const access = institutionAccess(context);
    const officerRoles = institutionWorkspacesFor(access.roles);
    const roles = officerRoles.length > 0 ? officerRoles : [await relationshipRole(context.institutionId)];
    for (const role of roles) {
      candidates.push({
        option: { id: `${context.institutionId}:${role}`, role, institutionId: context.institutionId, label: context.displayName },
        access,
      });
    }
  }

  if (me.actor.accountType === 'ordinary' && (await isExternalExaminer())) {
    candidates.push({
      option: { id: 'examiner', role: 'EXAMINER', institutionId: null, label: 'External examination' },
      access: { roles: [], capabilities: [], platformCapabilities: [] },
    });
  }

  const rank = (role: RoleKey) => ROLE_PRIORITY.indexOf(role);
  return candidates.sort((a, b) => rank(a.option.role) - rank(b.option.role));
}

/** The tab's stored choice when still available, then the tab's institution, then the highest priority. */
const chooseWorkspace = (candidates: Candidate[], preferredId?: string): Candidate | undefined => {
  const stored = preferredId ?? getStoredWorkspace();
  const institution = getInstitutionId();
  return (
    candidates.find((item) => item.option.id === stored) ??
    candidates.find((item) => item.option.institutionId !== null && item.option.institutionId === institution) ??
    candidates[0]
  );
};

// ------------------------------------------------------------ profile

/** Display name: official record, then preferred name, then the part of the email before "@". */
const displayName = (profile: ProfileResponse | null, email: string): string =>
  profile?.official?.officialName ?? profile?.preferredName ?? email.split('@')[0] ?? email;

const readProfile = (institutionId: string | null): Promise<ProfileResponse | null> =>
  gale<ProfileResponse>(ACCOUNT.profile, { institutionId }).catch(() => null);

// ------------------------------------------------------------ public API

/**
 * Builds the signed-in user from the backend: session, every eligible
 * workspace, the tab's chosen one, its roles and capabilities and the profile
 * name. Resolves to null when signed out.
 *
 * @param preferredWorkspaceId open this workspace when it is available.
 */
export async function loadSessionUser(preferredWorkspaceId?: string): Promise<SessionUser | null> {
  try {
    await gale(AUTH.session);
  } catch (error) {
    if (isSignedOut(error)) return null;
    throw error;
  }

  const me = await gale<MeResponse>(ACCOUNT.me);
  const candidates = await discoverWorkspaces(me);
  const chosen = chooseWorkspace(candidates, preferredWorkspaceId);

  if (!chosen) {
    // Close the backend session too, so the account is not left signed in without a workspace.
    await endSession().catch(() => undefined);
    throw new NoWorkspaceError();
  }

  const { option, access } = chosen;
  storeWorkspace(option.id);
  if (option.institutionId) setInstitutionId(option.institutionId);
  else clearInstitutionId();

  const profile = await readProfile(option.institutionId);

  return {
    id: me.actor.id,
    name: displayName(profile, me.actor.email),
    email: me.actor.email,
    role: option.role,
    context: option.label,
    institutionId: option.institutionId,
    avatarUrl: null,
    unreadNotifications: 0,
    mfaEnabled: me.actor.accountType === 'platform_privileged',
    activeContextId: option.id,
    access,
    workspaces: candidates.map((item) => item.option),
    workspaceId: option.id,
  };
}

/**
 * Moves this tab into another workspace. Institution and platform choices are
 * validated with POST /me/context first, as the backend asks.
 */
export async function switchWorkspace(option: WorkspaceOption): Promise<SessionUser | null> {
  if (option.institutionId) {
    await gale(ACCOUNT.selectContext, { method: 'POST', body: { kind: 'institution', institutionId: option.institutionId } });
  } else if (option.id === 'platform') {
    await gale(ACCOUNT.selectContext, { method: 'POST', body: { kind: 'platform' } });
  }
  return loadSessionUser(option.id);
}

/** Ends the backend session. Always clears this tab's workspace choice. */
export async function endSession(): Promise<void> {
  try {
    await gale(AUTH.signOut, { method: 'POST' });
  } finally {
    clearInstitutionId();
    clearStoredWorkspace();
  }
}
