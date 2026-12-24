import { buildPath, PATHS } from '@/app/router/paths';
import type { InstitutionAdminLinks } from '@/features/platform/institution-admin';

const P = PATHS.institutionAdmin;

/** Every Institution Admin destination, built from the route paths. */
export const INSTITUTION_ADMIN_LINKS: InstitutionAdminLinks = {
  dashboard: P.dashboard,
  users: P.users,
  inviteUser: P.inviteUser,
  membership: (membershipId) => buildPath(P.membership, { membershipId }),
  membershipRoles: (membershipId) => buildPath(P.membershipRoles, { membershipId }),
  membershipSuspension: (membershipId) => buildPath(P.membershipSuspension, { membershipId }),
  membershipDeactivation: (membershipId) => buildPath(P.membershipDeactivation, { membershipId }),
  profileChanges: P.profileChanges,
  profileChange: (requestId) => buildPath(P.profileChange, { requestId }),
  academicSetup: P.academicSetup,
  schools: P.schools,
  departments: P.departments,
  programmes: P.programmes,
  programme: (programmeId) => buildPath(P.programme, { programmeId }),
  academicYears: P.academicYears,
  workflows: P.workflows,
  terminology: P.terminology,
  deadlines: P.deadlines,
  correctionRouting: P.correctionRouting,
  defenseOutcomes: P.defenseOutcomes,
  repositoryDefaults: P.repositoryDefaults,
  branding: P.branding,
  reminders: P.reminders,
  supervisionRule: P.supervisionRule,
  reports: P.reports,
  exports: P.exports,
  support: P.support,
  supportTicket: (ticketId) => buildPath(P.supportTicket, { ticketId }),
  supportAccess: P.supportAccess,
  supportAccessRequest: (requestId) => buildPath(P.supportAccessRequest, { requestId }),
  supportSession: (requestId) => buildPath(P.supportSession, { requestId }),
  audit: P.audit,
  auditEvent: (eventId) => buildPath(P.auditEvent, { eventId }),
};
