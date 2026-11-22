import { roleLabel } from '@/shared/config/roles';
import type { Membership, OfficialField, ProfileChangeRequest, SessionUser } from '@/shared/types/platform';
import {
  accessRequestsTable,
  accountProfilesTable,
  auditTable,
  createId,
  dataChanges,
  institutionsTable,
  MOCK_NOW,
  membershipsTable,
  mockMutation,
  mockQuery,
  nowIso,
  profileChangeRequestsTable,
  programmesTable,
  recordAudit,
  TENANT_ROLES,
} from '@/mocks';
import type { InstitutionDashboard, InviteMemberInput, MembershipView, ProfileChangeView } from '@/features/platform/institution-admin/types';

const DAY_MS = 86_400_000;
const EXPIRING_SOON_DAYS = 2;
const SENSITIVE_WINDOW_DAYS = 7;

/** Labels for official profile fields, used in decisions and audit. */
export const OFFICIAL_FIELD_NAMES: Record<OfficialField, string> = {
  officialName: 'Official name',
  institutionalEmail: 'Institution email',
  programme: 'Programme',
  department: 'Department',
  staffTitle: 'Official title',
};

export const subscribeToTenant = dataChanges.subscribe;

const institutionIdOf = (user: SessionUser): string => user.institutionId ?? '';

const institutionNameOf = (user: SessionUser): string => institutionsTable.find(institutionIdOf(user))?.name ?? user.context;

export const toMembershipView = (membership: Membership): MembershipView => ({
  ...membership,
  roles: TENANT_ROLES.filter((role) => membership.roleIds.includes(role.id)),
});

export const tenantRoles = () => TENANT_ROLES;

const tenantMembers = (user: SessionUser) => membershipsTable.list().filter((item) => item.institutionId === institutionIdOf(user));

/** Programmes missing the supervision rules needed to start cases. */
export const programmeConfigGaps = () => programmesTable.list().filter((programme) => programme.active && programme.minimumSupervisors === 0);

export const getInstitutionDashboard = (user: SessionUser): Promise<InstitutionDashboard> =>
  mockQuery(
    () => {
      const invited = tenantMembers(user).filter((item) => item.state === 'invited');
      const institutionId = institutionIdOf(user);
      return {
        institutionName: institutionNameOf(user),
        pendingInvites: invited.length,
        invitesExpiringSoon: invited.filter(
          (item) => item.invitationExpiresAt && new Date(item.invitationExpiresAt).getTime() - MOCK_NOW.getTime() < EXPIRING_SOON_DAYS * DAY_MS,
        ).length,
        pendingProfileChanges: profileChangeRequestsTable.list().filter((item) => item.institutionId === institutionId && item.status === 'pending').length,
        pendingAccess: accessRequestsTable.list().filter((item) => item.institutionId === institutionId && item.status === 'pending').length,
        configGaps: programmeConfigGaps().length,
        recentSensitive: auditTable
          .list()
          .filter((event) => event.institutionId === institutionId && ['user', 'config', 'support'].includes(event.category))
          .filter((event) => MOCK_NOW.getTime() - new Date(event.at).getTime() < SENSITIVE_WINDOW_DAYS * DAY_MS).length,
      };
    },
    {
      empty: () => ({
        institutionName: institutionNameOf(user),
        pendingInvites: 0,
        invitesExpiringSoon: 0,
        pendingProfileChanges: 0,
        pendingAccess: 0,
        configGaps: 0,
        recentSensitive: 0,
      }),
    },
  );

export const listMemberships = (user: SessionUser): Promise<MembershipView[]> =>
  mockQuery(() => tenantMembers(user).map(toMembershipView), { empty: () => [] });

export const getMembership = (id: string): Promise<MembershipView> => mockQuery(() => toMembershipView(membershipsTable.get(id)));

export const isMemberEmailTaken = (email: string): boolean =>
  membershipsTable.list().some((item) => item.email === email.trim().toLowerCase() && item.state !== 'deactivated');

const auditMember = (user: SessionUser, membership: Membership, action: string, summary: string, reason: string | null = null) =>
  recordAudit({
    actorName: user.name,
    actorRole: roleLabel(user.role),
    action,
    summary,
    targetLabel: membership.name,
    institutionId: membership.institutionId,
    institutionName: institutionNameOf(user),
    category: 'user',
    scope: 'tenant',
    reason,
  });

/** Applies a change, records it on the membership history and bumps the version. */
const applyChange = (id: string, text: string, patch: Partial<Membership>) =>
  membershipsTable.update(id, (current) => ({
    ...patch,
    history: [{ id: createId('mh'), at: nowIso(), text }, ...current.history],
    version: current.version + 1,
  }));

const versionOf = (id: string) => () => membershipsTable.get(id).version;

export const inviteMember = (user: SessionUser, input: InviteMemberInput): Promise<Membership> =>
  mockMutation(() => {
    const now = nowIso();
    const created = membershipsTable.insert({
      id: createId('mem'),
      institutionId: institutionIdOf(user),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      roleIds: [input.roleId],
      unit: input.unit,
      scope: input.scope.trim() || input.unit,
      state: 'invited',
      memberSince: now,
      rolesGrantedAt: now,
      invitationExpiresAt: new Date(MOCK_NOW.getTime() + input.expiryDays * DAY_MS).toISOString(),
      welcomeNote: input.welcomeNote.trim() || null,
      suspension: null,
      deactivation: null,
      history: [{ id: createId('mh'), at: now, text: `Invited by ${user.name}` }],
      version: 1,
    });
    auditMember(user, created, 'Membership invited', TENANT_ROLES.find((role) => role.id === input.roleId)?.label ?? '');
    return created;
  });

export const resendInvitation = (user: SessionUser, id: string): Promise<Membership> =>
  mockMutation(() => {
    const updated = applyChange(id, 'Invitation resent', { invitationExpiresAt: new Date(MOCK_NOW.getTime() + 7 * DAY_MS).toISOString() });
    auditMember(user, updated, 'Invitation resent', updated.email);
    return updated;
  });

export const updateRoles = (user: SessionUser, id: string, roleIds: string[], summary: string, expectedVersion: number): Promise<Membership> =>
  mockMutation(
    () => {
      const updated = applyChange(id, summary, { roleIds, rolesGrantedAt: nowIso() });
      auditMember(user, updated, 'Roles and scopes changed', summary);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

export const suspendMember = (user: SessionUser, id: string, reason: string, expectedVersion: number): Promise<Membership> =>
  mockMutation(
    () => {
      const updated = applyChange(id, `Suspended · ${reason}`, { state: 'suspended', suspension: { at: nowIso(), reason, by: user.name } });
      auditMember(user, updated, 'Membership suspended', reason, reason);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

export const reactivateMember = (user: SessionUser, id: string, note: string, expectedVersion: number): Promise<Membership> =>
  mockMutation(
    () => {
      const updated = applyChange(id, `Reactivated · ${note}`, { state: 'active', suspension: null });
      auditMember(user, updated, 'Membership reactivated', note, note);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

export const deactivateMember = (user: SessionUser, id: string, reason: string, expectedVersion: number): Promise<Membership> =>
  mockMutation(
    () => {
      const updated = applyChange(id, `Deactivated · ${reason}`, { state: 'deactivated', deactivation: { at: nowIso(), reason, by: user.name }, suspension: null });
      auditMember(user, updated, 'Membership deactivated', reason, reason);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

const toChangeView = (request: ProfileChangeRequest): ProfileChangeView => ({ ...request, fieldLabel: OFFICIAL_FIELD_NAMES[request.field] });

export const listProfileChanges = (user: SessionUser): Promise<ProfileChangeView[]> =>
  mockQuery(
    () =>
      profileChangeRequestsTable
        .list()
        .filter((item) => item.institutionId === institutionIdOf(user))
        .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
        .map(toChangeView),
    { empty: () => [] },
  );

export const getProfileChange = (id: string): Promise<ProfileChangeView> => mockQuery(() => toChangeView(profileChangeRequestsTable.get(id)));

/** Approves or rejects a request. Approval updates the official value on the member's profile. */
export const decideProfileChange = (user: SessionUser, id: string, approve: boolean, note: string): Promise<ProfileChangeRequest> =>
  mockMutation(() => {
    const request = profileChangeRequestsTable.update(id, {
      status: approve ? 'approved' : 'rejected',
      decisionNote: note,
      decidedBy: user.name,
      decidedAt: nowIso(),
    });
    if (approve) {
      const profile = accountProfilesTable.find(request.userId);
      if (profile) accountProfilesTable.update(profile.id, { official: { ...profile.official, [request.field]: request.requestedValue } });
      const membership = membershipsTable.list().find((item) => item.name === request.userName);
      if (membership && request.field === 'officialName') membershipsTable.update(membership.id, { name: request.requestedValue });
      if (membership && request.field === 'institutionalEmail') membershipsTable.update(membership.id, { email: request.requestedValue });
    }
    recordAudit({
      actorName: user.name,
      actorRole: roleLabel(user.role),
      action: approve ? 'Profile change approved' : 'Profile change rejected',
      summary: `${OFFICIAL_FIELD_NAMES[request.field]}: ${request.currentValue} → ${request.requestedValue}`,
      targetLabel: request.reference,
      institutionId: request.institutionId,
      institutionName: institutionNameOf(user),
      category: 'user',
      scope: 'tenant',
      reason: note,
    });
    return request;
  });
