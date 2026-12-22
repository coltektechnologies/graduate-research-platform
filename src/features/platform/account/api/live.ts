import { ApiError, ENDPOINTS, setInstitutionId } from '@/shared/api';
import { isPlatformRole, roleLabel } from '@/shared/config/roles';
import type { AcademicContext, AccountProfile, OfficialField, PersonalDetails, ProfileChangeRequest, SessionDevice, SessionUser } from '@/shared/types/platform';
import { sessionStore } from '@/mocks';
import { institutionRoleFor } from '@/features/platform/auth/api/live/roles';
import type { ContextsResponse } from '@/features/platform/auth/api/live/types';
import { backendChanges, call, oneLine, optional } from '@/features/platform/live/request';

/*
 * Account and security on the Gale backend (VITE_ENABLE_MOCKS=false).
 * Profile, official-detail requests, password, signed-in sessions,
 * email two-step and workspace switching for the signed-in user.
 */

const API = ENDPOINTS.platform.account;

export const subscribeToAccountBackend = backendChanges.subscribe;

const NOT_SET = 'Not set';

/** Personal and official details as the backend stores them. */
interface BackendProfile {
  preferredName: string | null;
  phone: string | null;
  revision: number;
  official: {
    revision: number;
    officialName: string;
    institutionalEmail: string | null;
    title: string | null;
    staffIdentifier: string | null;
    departmentId: string | null;
  } | null;
}

type BackendField = 'officialName' | 'institutionalEmail' | 'title' | 'staffIdentifier' | 'departmentId';

interface BackendRequest {
  id: string;
  field: BackendField;
  proposedValue: string;
  reason: string;
  createdAt: string;
  status: ProfileChangeRequest['status'];
  decisionReason: string | null;
  decidedAt: string | null;
}

export interface BackendSession {
  id: string;
  createdAt: string;
  expiresAt: string;
  current: boolean;
}

export interface EmailTwoStep {
  available: boolean;
  enabled: boolean;
  mandatory: boolean;
  required: boolean;
}

/** Official fields people can ask to change on the backend. Department and programme need a staff request. */
export const LIVE_REQUEST_FIELDS: OfficialField[] = ['officialName', 'institutionalEmail', 'staffTitle'];

const FIELD_TO_BACKEND: Partial<Record<OfficialField, BackendField>> = {
  officialName: 'officialName',
  institutionalEmail: 'institutionalEmail',
  staffTitle: 'title',
};

const FIELD_FROM_BACKEND: Record<BackendField, OfficialField> = {
  officialName: 'officialName',
  institutionalEmail: 'institutionalEmail',
  title: 'staffTitle',
  staffIdentifier: 'staffTitle',
  departmentId: 'department',
};

/** Revisions kept so edits send the revision they were based on. */
let profileRevision = 0;
let officialRevision = 0;

const institutionOf = (user: SessionUser) => user.institutionId ?? undefined;

const toProfile = (record: BackendProfile, user: SessionUser): AccountProfile => {
  profileRevision = record.revision;
  officialRevision = record.official?.revision ?? 0;
  return {
    id: user.id,
    personal: { displayName: record.preferredName ?? record.official?.officialName ?? user.name, phone: record.phone ?? NOT_SET },
    official: {
      officialName: record.official?.officialName ?? user.name,
      institutionalEmail: record.official?.institutionalEmail ?? user.email,
      programme: NOT_SET,
      department: NOT_SET,
      staffTitle: record.official?.title ?? roleLabel(user.role),
    },
    institutionName: user.context,
    accountState: 'active',
  };
};

const toRequest = (record: BackendRequest, user: SessionUser, profile: AccountProfile): ProfileChangeRequest => {
  const field = FIELD_FROM_BACKEND[record.field];
  return {
    id: record.id,
    reference: `PCR-${record.id.replace(/-/g, '').slice(-6).toUpperCase()}`,
    institutionId: user.institutionId ?? '',
    userId: user.id,
    userName: profile.official.officialName,
    userRole: roleLabel(user.role),
    field,
    currentValue: profile.official[field],
    requestedValue: record.proposedValue,
    reason: record.reason,
    submittedAt: record.createdAt,
    status: record.status,
    decisionNote: record.decisionReason,
    decidedBy: null,
    decidedAt: record.decidedAt,
    supportingNote: null,
  };
};

export const listSessions = async (): Promise<BackendSession[]> =>
  (await call<{ sessions: BackendSession[] }>(API.sessions, { query: { limit: 50 } })).sessions;

export const getOverview = async (user: SessionUser): Promise<{ profile: AccountProfile; device: SessionDevice; pendingRequests: ProfileChangeRequest[] }> => {
  const institutionId = institutionOf(user);
  const [record, sessions, requests] = await Promise.all([
    call<BackendProfile>(API.profile, { institutionId }),
    optional(listSessions()),
    institutionId ? optional(call<{ items: BackendRequest[] }>(API.officialRequests, { query: { status: 'pending', limit: 50 }, institutionId })) : Promise.resolve(null),
  ]);
  const profile = toProfile(record, user);
  const current = sessions?.find((session) => session.current);
  return {
    profile,
    device: { device: 'This browser', lastVerifiedAt: current?.createdAt ?? new Date().toISOString(), location: '' },
    pendingRequests: (requests?.items ?? []).map((item) => toRequest(item, user, profile)),
  };
};

const optionalText = (value: string): string | null => {
  const text = value.trim();
  return text && text !== NOT_SET ? text : null;
};

export const updatePersonal = async (user: SessionUser, personal: PersonalDetails): Promise<AccountProfile> => {
  const record = await call<BackendProfile>(
    API.profile,
    {
      method: 'PATCH',
      body: { expectedRevision: profileRevision, patch: { preferredName: optionalText(personal.displayName), phone: optionalText(personal.phone) } },
      institutionId: institutionOf(user),
    },
    profileRevision,
  );
  const profile = toProfile(record, user);
  sessionStore.setUser({ ...user, name: profile.personal.displayName });
  backendChanges.notify();
  return profile;
};

/** Error code returned when the current password is wrong; the dialog shows it on the field. */
export const WRONG_PASSWORD = 'invalid_password';

export const changePassword = async (current: string, next: string): Promise<void> => {
  try {
    await call(API.changePassword, { method: 'POST', body: { currentPassword: current, newPassword: next } });
  } catch (error) {
    if (error instanceof ApiError && (error.code === 'INVALID_CREDENTIALS' || error.status === 401)) throw new Error(WRONG_PASSWORD);
    throw error;
  }
};

export const submitOfficialChange = async (user: SessionUser, field: OfficialField, requestedValue: string, reason: string): Promise<ProfileChangeRequest> => {
  const backendField = FIELD_TO_BACKEND[field];
  if (!backendField) throw new Error('This detail is changed by your institution. Contact your Graduate School.');
  const institutionId = institutionOf(user);
  const overview = await getOverview(user);
  const created = await call<BackendRequest>(
    API.officialRequests,
    {
      method: 'POST',
      body: { expectedRevision: officialRevision, field: backendField, proposedValue: requestedValue.trim(), reason: oneLine(reason) },
      idempotent: true,
      institutionId,
    },
    officialRevision,
  );
  backendChanges.notify();
  return toRequest(created, user, overview.profile);
};

// ---------------------------------------------------------------- sessions and email two-step

export const signOutSession = async (id: string): Promise<void> => {
  await call(API.session(id), { method: 'DELETE' });
  backendChanges.notify();
};

export const signOutEverywhere = async (): Promise<void> => {
  await call(API.sessions, { method: 'DELETE' });
};

export const getEmailTwoStep = (): Promise<EmailTwoStep> => call<EmailTwoStep>(API.emailTwoStep);

/** Starts a change: the backend emails a code to confirm it. */
export const requestEmailTwoStep = async (enabled: boolean, password: string): Promise<string> =>
  (await call<{ flow: string }>(API.emailTwoStepRequest, { method: 'POST', body: { enabled, password } })).flow;

export const confirmEmailTwoStep = async (flow: string, code: string): Promise<boolean> => {
  const result = await call<{ enabled: boolean }>(API.emailTwoStepConfirm, { method: 'POST', body: { flow, code: code.trim() } });
  backendChanges.notify();
  return result.enabled;
};

// ---------------------------------------------------------------- workspaces

export const listContexts = async (user: SessionUser): Promise<AcademicContext[]> => {
  if (isPlatformRole(user.role)) return [];
  const contexts = await call<ContextsResponse>(API.contexts);
  return contexts.contexts.flatMap((context) => {
    const role = institutionRoleFor(context.roles.map((item) => item.key));
    if (!role) return [];
    const label = roleLabel(role);
    return [
      {
        id: context.institutionId,
        institutionId: context.institutionId,
        institutionName: context.displayName,
        institutionShortName: context.displayName,
        role,
        roleLabel: label,
        scope: context.displayName,
        note: context.roles.map((item) => item.label).join(' · ') || label,
      },
    ];
  });
};

/** Confirms the workspace with the backend, then moves this tab into it. */
export const switchContext = async (user: SessionUser, context: AcademicContext): Promise<SessionUser> => {
  await call(API.selectContext, { method: 'POST', body: { kind: 'institution', institutionId: context.institutionId } });
  setInstitutionId(context.institutionId);
  const next: SessionUser = { ...user, institutionId: context.institutionId, context: context.institutionShortName, role: context.role, activeContextId: context.id };
  sessionStore.setUser(next);
  backendChanges.notify();
  return next;
};
