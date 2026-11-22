import { buildPath, PATHS } from '@/app/router/paths';
import type { PlatformSupportLinks } from '@/features/platform/platform-support';

const P = PATHS.platformSupport;

/** Every Platform Support destination, built from the route paths. */
export const PLATFORM_SUPPORT_LINKS: PlatformSupportLinks = {
  dashboard: P.dashboard,
  queue: P.queue,
  ticket: (ticketId) => buildPath(P.ticket, { ticketId }),
  requestAccess: (ticketId) => buildPath(P.requestAccess, { ticketId }),
  accessStatus: (requestId) => buildPath(P.accessStatus, { requestId }),
  session: (requestId) => buildPath(P.session, { requestId }),
  health: P.health,
  incident: (incidentId) => buildPath(P.incident, { incidentId }),
  audit: P.audit,
  auditEvent: (eventId) => buildPath(P.auditEvent, { eventId }),
};
