import { buildPath, PATHS } from '@/app/router/paths';
import type { PlatformAdminLinks } from '@/features/platform/platform-admin';

const P = PATHS.platformAdmin;

/** Every Platform Admin destination, built from the route paths. */
export const PLATFORM_ADMIN_LINKS: PlatformAdminLinks = {
  dashboard: P.dashboard,
  institutions: P.institutions,
  createInstitution: P.createInstitution,
  pilots: P.pilots,
  institution: (institutionId) => buildPath(P.institution, { institutionId }),
  onboarding: (institutionId) => buildPath(P.onboarding, { institutionId }),
  initialAdmin: (institutionId) => buildPath(P.initialAdmin, { institutionId }),
  pilot: (institutionId) => buildPath(P.pilot, { institutionId }),
  convertPilot: (institutionId) => buildPath(P.convertPilot, { institutionId }),
  pilotDecision: (institutionId) => buildPath(P.pilotDecision, { institutionId }),
  suspension: (institutionId) => buildPath(P.suspension, { institutionId }),
  closure: (institutionId) => buildPath(P.closure, { institutionId }),
  history: (institutionId) => buildPath(P.lifecycleHistory, { institutionId }),
  support: P.support,
  supportTicket: (ticketId) => buildPath(P.supportTicket, { ticketId }),
  supportAccess: P.supportAccess,
  staff: P.staff,
  inviteStaff: P.inviteStaff,
  staffMember: (staffId) => buildPath(P.staffMember, { staffId }),
  staffRole: (staffId) => buildPath(P.staffRole, { staffId }),
  staffSuspension: (staffId) => buildPath(P.staffSuspension, { staffId }),
  staffMfa: (staffId) => buildPath(P.staffMfa, { staffId }),
  health: P.health,
  incident: (incidentId) => buildPath(P.incident, { incidentId }),
  audit: P.audit,
  auditEvent: (eventId) => buildPath(P.auditEvent, { eventId }),
  settings: P.settings,
  securityDefaults: P.securityDefaults,
};
