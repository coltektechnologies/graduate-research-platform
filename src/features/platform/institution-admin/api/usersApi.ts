import type { Membership, OfficialField, ProfileChangeRequest, SessionUser } from '@/shared/types/platform';
import type { InstitutionDashboard, InviteMemberInput, MembershipView, ProfileChangeView } from '@/features/platform/institution-admin/types';
import * as live from '@/features/platform/institution-admin/api/live';


/** Labels for official profile fields, used in decisions and audit. */
export const OFFICIAL_FIELD_NAMES: Record<OfficialField, string> = {
  officialName: 'Official name',
  institutionalEmail: 'Institution email',
  programme: 'Programme',
  department: 'Department',
  staffTitle: 'Official title',
};

export const subscribeToTenant = live.subscribeToBackend;

export const tenantRoles = () => (live.LIVE_ROLES);

export const getInstitutionDashboard = (user: SessionUser): Promise<InstitutionDashboard> =>
  live.getInstitutionDashboard(user.context);

export const listMemberships = (_user: SessionUser): Promise<MembershipView[]> =>
  live.listMemberships();

export const getMembership = (id: string): Promise<MembershipView> => (live.getMembership(id));

/** The backend checks addresses itself when the invitation is sent. */
export const isMemberEmailTaken = (_email: string): boolean =>
  false;

export const inviteMember = (_user: SessionUser, input: InviteMemberInput): Promise<Membership> =>
  live.inviteMember(input);

export const updateRoles = (
  _user: SessionUser,
  id: string,
  roleIds: string[],
  _summary: string,
  expectedVersion: number,
  units: Record<string, live.UnitScope> = {},
): Promise<Membership> => live.updateRoles(id, roleIds, expectedVersion, units);

export const suspendMember = (_user: SessionUser, id: string, reason: string, expectedVersion: number): Promise<Membership> =>
  live.runMemberAction(id, 'suspend', reason, expectedVersion);

export const reactivateMember = (_user: SessionUser, id: string, note: string, expectedVersion: number): Promise<Membership> =>
  live.runMemberAction(id, 'reactivate', note, expectedVersion);

export const deactivateMember = (_user: SessionUser, id: string, reason: string, expectedVersion: number): Promise<Membership> =>
  live.runMemberAction(id, 'deactivate', reason, expectedVersion);

export const listProfileChanges = (_user: SessionUser): Promise<ProfileChangeView[]> =>
  live.listProfileChanges();

export const getProfileChange = (id: string): Promise<ProfileChangeView> =>
  live.getProfileChange(id);

/** Approves or rejects a request. Approval updates the official value on the member's profile. */
export const decideProfileChange = (_user: SessionUser, id: string, approve: boolean, note: string): Promise<ProfileChangeRequest> =>
  live.decideProfileChange(id, approve, note);
