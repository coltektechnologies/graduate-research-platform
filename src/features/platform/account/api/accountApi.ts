import { isPlatformRole, roleLabel } from '@/shared/config/roles';
import type {
  AcademicContext,
  AccountProfile,
  OfficialField,
  PersonalDetails,
  ProfileChangeRequest,
  SessionDevice,
  SessionUser,
} from '@/shared/types/platform';
import {
  accountProfilesTable,
  createId,
  dataChanges,
  institutionsTable,
  MOCK_ACADEMIC_CONTEXTS,
  MOCK_CONFIG,
  MOCK_SESSION_DEVICE,
  mockMutation,
  mockQuery,
  nowIso,
  profileChangeRequestsTable,
  sessionStore,
} from '@/mocks';

const PLATFORM_ORGANISATION = 'COLTEK Technologies';
const NOT_SET = 'Not set';

/** Builds a profile for accounts that do not have one stored yet. */
const defaultProfile = (user: SessionUser): AccountProfile => ({
  id: user.id,
  personal: { displayName: user.name, phone: NOT_SET },
  official: {
    officialName: user.name,
    institutionalEmail: user.email,
    programme: 'Not applicable',
    department: user.context,
    staffTitle: roleLabel(user.role),
  },
  institutionName: user.institutionId ? institutionsTable.get(user.institutionId).name : PLATFORM_ORGANISATION,
  accountState: 'active',
});

const ensureProfile = (user: SessionUser): AccountProfile => {
  const existing = accountProfilesTable.find(user.id);
  if (existing) return existing;
  return accountProfilesTable.insert(defaultProfile(user));
};

export interface AccountOverview {
  profile: AccountProfile;
  device: SessionDevice;
  pendingRequests: ProfileChangeRequest[];
}

/** Subscribe to account data changes. */
export const subscribeToAccount = dataChanges.subscribe;

export const getAccountOverview = (user: SessionUser): Promise<AccountOverview> =>
  mockQuery(() => ({
    profile: accountProfilesTable.find(user.id) ?? defaultProfile(user),
    device: MOCK_SESSION_DEVICE,
    pendingRequests: profileChangeRequestsTable.list().filter((request) => request.userId === user.id && request.status === 'pending'),
  }));

export const updatePersonalDetails = (user: SessionUser, personal: PersonalDetails): Promise<AccountProfile> =>
  mockMutation(() => {
    ensureProfile(user);
    const profile = accountProfilesTable.update(user.id, { personal });
    sessionStore.setUser({ ...user, name: personal.displayName });
    return profile;
  });

export const changePassword = (current: string, next: string): Promise<void> =>
  mockMutation(() => {
    if (current.length < MOCK_CONFIG.minPasswordLength || next.length < 12) throw new Error('invalid_password');
  });

/** The single context for accounts that belong to one institution. */
const homeContext = (user: SessionUser): AcademicContext[] => {
  if (isPlatformRole(user.role) || !user.institutionId) return [];
  const institution = institutionsTable.find(user.institutionId);
  if (!institution) return [];
  const label = roleLabel(user.role);
  return [
    {
      id: `ctx_${user.id}`,
      institutionId: institution.id,
      institutionName: institution.name,
      institutionShortName: institution.shortName,
      role: user.role,
      roleLabel: label,
      scope: institution.shortName,
      note: label,
    },
  ];
};

/** Institution roles the user is authorized for. Accounts in one institution get that one context. */
export const getAcademicContexts = (user: SessionUser): Promise<AcademicContext[]> =>
  mockQuery(() => MOCK_ACADEMIC_CONTEXTS[user.id] ?? homeContext(user), { empty: () => [] });

/** True when this context is the one the session is using. */
export const isCurrentContext = (user: SessionUser, context: AcademicContext): boolean =>
  user.activeContextId
    ? user.activeContextId === context.id
    : context.institutionId === user.institutionId && context.role === user.role;

/** Moves the session into another authorized institution context. */
export const switchAcademicContext = (user: SessionUser, context: AcademicContext): Promise<SessionUser> =>
  mockMutation(() => {
    const next: SessionUser = {
      ...user,
      institutionId: context.institutionId,
      context: context.institutionShortName,
      role: context.role,
      activeContextId: context.id,
    };
    sessionStore.setUser(next);
    return next;
  });

const nextReference = (): string => {
  const highest = profileChangeRequestsTable
    .list()
    .map((request) => Number(request.reference.replace(/\D/g, '')))
    .reduce((max, value) => Math.max(max, value), 0);
  return `PCR-${String(highest + 1).padStart(4, '0')}`;
};

export interface OfficialChangeInput {
  field: OfficialField;
  requestedValue: string;
  reason: string;
}

/** Sends an official-detail change to the institution for review. */
export const submitOfficialChange = (user: SessionUser, input: OfficialChangeInput): Promise<ProfileChangeRequest> =>
  mockMutation(() => {
    const profile = ensureProfile(user);
    return profileChangeRequestsTable.insert({
      id: createId('pcr'),
      reference: nextReference(),
      institutionId: user.institutionId ?? '',
      userId: user.id,
      userName: profile.official.officialName,
      userRole: roleLabel(user.role),
      field: input.field,
      currentValue: profile.official[input.field],
      requestedValue: input.requestedValue.trim(),
      reason: input.reason.trim(),
      submittedAt: nowIso(),
      status: 'pending',
      decisionNote: null,
      decidedBy: null,
      decidedAt: null,
      supportingNote: null,
    });
  });
