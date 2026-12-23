import type { RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { platformPage, roleArea } from './helpers';
import { withBackendErrors } from './withBackendErrors';

const P = PATHS.platformSupport;

/** Platform Support workspace. */
const pages: RouteObject[] = [
  platformPage(P.dashboard, 'Support dashboard', () => import('@/app/pages/platform/platform-support/DashboardPage')),
  platformPage(P.queue, 'Support queue', () => import('@/app/pages/platform/platform-support/QueuePage')),
  platformPage(P.ticket, 'Support ticket', () => import('@/app/pages/platform/platform-support/TicketPage')),
  platformPage(P.requestAccess, 'Request temporary access', () => import('@/app/pages/platform/platform-support/RequestAccessPage')),
  platformPage(P.accessStatus, 'Access request', () => import('@/app/pages/platform/platform-support/AccessStatusPage')),
  platformPage(P.session, 'Support session', () => import('@/app/pages/platform/platform-support/SessionPage')),
  platformPage(P.health, 'Platform health', () => import('@/app/pages/platform/platform-support/HealthPage')),
  platformPage(P.incident, 'Incident', () => import('@/app/pages/platform/platform-support/IncidentPage')),
  platformPage(P.audit, 'Support audit', () => import('@/app/pages/platform/platform-support/AuditPage')),
  platformPage(P.auditEvent, 'Audit event', () => import('@/app/pages/platform/platform-support/AuditEventPage')),
];

export const platformSupportRoutes: RouteObject = withBackendErrors(roleArea('PLATFORM_SUPPORT', pages));
