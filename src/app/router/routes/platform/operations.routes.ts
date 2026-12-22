import type { RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { platformPage, roleArea } from './helpers';
import { withBackendErrors } from './withBackendErrors';

const P = PATHS.operations;

/** Operations Viewer workspace (read only). */
const pages: RouteObject[] = [
  platformPage(P.dashboard, 'Operations overview', () => import('@/app/pages/platform/operations/DashboardPage')),
  platformPage(P.institutions, 'Institutions', () => import('@/app/pages/platform/operations/InstitutionsPage')),
  platformPage(P.institution, 'Institution', () => import('@/app/pages/platform/operations/InstitutionPage')),
  platformPage(P.health, 'Platform health', () => import('@/app/pages/platform/operations/HealthPage')),
  platformPage(P.incident, 'Incident', () => import('@/app/pages/platform/operations/IncidentPage')),
  platformPage(P.audit, 'Audit', () => import('@/app/pages/platform/operations/AuditPage')),
  platformPage(P.auditEvent, 'Audit event', () => import('@/app/pages/platform/operations/AuditEventPage')),
  platformPage(P.help, 'Help & support', () => import('@/app/pages/platform/operations/HelpPage')),
];

export const operationsRoutes: RouteObject = withBackendErrors(roleArea('OPERATIONS_VIEWER', pages));
