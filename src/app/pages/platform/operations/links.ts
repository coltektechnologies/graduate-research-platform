import { buildPath, PATHS } from '@/app/router/paths';
import type { OperationsLinks } from '@/features/platform/operations';

const P = PATHS.operations;

/** Every Operations Viewer destination, built from the route paths. */
export const OPERATIONS_LINKS: OperationsLinks = {
  dashboard: P.dashboard,
  institutions: P.institutions,
  institution: (institutionId) => buildPath(P.institution, { institutionId }),
  health: P.health,
  incident: (incidentId) => buildPath(P.incident, { incidentId }),
  audit: P.audit,
  auditEvent: (eventId) => buildPath(P.auditEvent, { eventId }),
  help: P.help,
};
