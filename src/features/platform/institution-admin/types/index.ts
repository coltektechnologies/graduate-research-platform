import type { Membership, ProfileChangeRequest, TenantRole } from '@/shared/types/platform';

/** Every Institution Admin destination. Built by the app from its route paths. */
export interface InstitutionAdminLinks {
  dashboard: string;
  users: string;
  inviteUser: string;
  membership: (membershipId: string) => string;
  membershipRoles: (membershipId: string) => string;
  membershipSuspension: (membershipId: string) => string;
  membershipDeactivation: (membershipId: string) => string;
  profileChanges: string;
  profileChange: (requestId: string) => string;
  academicSetup: string;
  schools: string;
  departments: string;
  programmes: string;
  programme: (programmeId: string) => string;
  academicYears: string;
  workflows: string;
  terminology: string;
  deadlines: string;
  correctionRouting: string;
  defenseOutcomes: string;
  repositoryDefaults: string;
  branding: string;
  reminders: string;
  supervisionRule: string;
  reports: string;
  exports: string;
  support: string;
  supportTicket: (ticketId: string) => string;
  supportAccess: string;
  supportAccessRequest: (requestId: string) => string;
  supportSession: (requestId: string) => string;
  audit: string;
  auditEvent: (eventId: string) => string;
}

export interface LinksProps {
  links: InstitutionAdminLinks;
}

/** Membership with its role definitions resolved. */
export interface MembershipView extends Membership {
  roles: TenantRole[];
}

export interface InstitutionDashboard {
  institutionName: string;
  pendingInvites: number;
  invitesExpiringSoon: number;
  pendingProfileChanges: number;
  pendingAccess: number;
  configGaps: number;
  recentSensitive: number;
}

export interface ProfileChangeView extends ProfileChangeRequest {
  fieldLabel: string;
}

export interface InviteMemberInput {
  name: string;
  email: string;
  roleId: string;
  unit: string;
  scope: string;
  expiryDays: number;
  welcomeNote: string;
  /** Exact organizational scope for the initial role (live mode). */
  scopeRef?: { kind: 'institution' } | { kind: 'school' | 'department' | 'programme'; id: string };
}
