import type { RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { platformPage, roleArea } from './helpers';
import { withBackendErrors } from './withBackendErrors';

const P = PATHS.platformAdmin;
/** Platform Admin workspace. */
const pages: RouteObject[] = [
  platformPage(P.dashboard, 'Platform administration', () => import('@/app/pages/platform/platform-admin/DashboardPage')),
  platformPage(P.institutions, 'Institutions', () => import('@/app/pages/platform/platform-admin/InstitutionsPage')),
  platformPage(P.createInstitution, 'Create institution', () => import('@/app/pages/platform/platform-admin/CreateInstitutionPage')),
  platformPage(P.pilots, 'Pilot portfolio', () => import('@/app/pages/platform/platform-admin/PilotPortfolioPage')),
  platformPage(P.institution, 'Institution', () => import('@/app/pages/platform/platform-admin/InstitutionDetailPage')),
  platformPage(P.onboarding, 'Institution onboarding', () => import('@/app/pages/platform/platform-admin/OnboardingPage')),
  platformPage(P.initialAdmin, 'Institution administrator', () => import('@/app/pages/platform/platform-admin/InitialAdminPage')),
  platformPage(P.pilot, 'Pilot lifecycle', () => import('@/app/pages/platform/platform-admin/PilotDetailPage')),
  platformPage(P.convertPilot, 'Convert pilot to Active', () => import('@/app/pages/platform/platform-admin/ConvertPilotPage')),
  platformPage(P.pilotDecision, 'Pilot decision', () => import('@/app/pages/platform/platform-admin/PilotDecisionPage')),
  platformPage(P.suspension, 'Institution suspension', () => import('@/app/pages/platform/platform-admin/SuspensionPage')),
  platformPage(P.closure, 'Close institution', () => import('@/app/pages/platform/platform-admin/ClosurePage')),
  platformPage(P.lifecycleHistory, 'Lifecycle history', () => import('@/app/pages/platform/platform-admin/LifecycleHistoryPage')),
  platformPage(P.support, 'Platform support', () => import('@/app/pages/platform/platform-admin/SupportOverviewPage')),
  platformPage(P.supportTicket, 'Support ticket', () => import('@/app/pages/platform/platform-admin/TicketDetailPage')),
  platformPage(P.supportAccess, 'Support access governance', () => import('@/app/pages/platform/platform-admin/AccessGovernancePage')),
  platformPage(P.staff, 'Platform staff', () => import('@/app/pages/platform/platform-admin/StaffPage')),
  platformPage(P.inviteStaff, 'Invite platform staff', () => import('@/app/pages/platform/platform-admin/InviteStaffPage')),
  platformPage(P.staffMember, 'Platform staff detail', () => import('@/app/pages/platform/platform-admin/StaffDetailPage')),
  platformPage(P.staffRole, 'Change platform role', () => import('@/app/pages/platform/platform-admin/StaffRolePage')),
  platformPage(P.staffSuspension, 'Platform account suspension', () => import('@/app/pages/platform/platform-admin/StaffSuspensionPage')),
  platformPage(P.staffMfa, 'Reset platform MFA', () => import('@/app/pages/platform/platform-admin/StaffMfaPage')),
  platformPage(P.health, 'Service health', () => import('@/app/pages/platform/platform-admin/HealthPage')),
  platformPage(P.incident, 'Incident', () => import('@/app/pages/platform/platform-admin/IncidentPage')),
  platformPage(P.audit, 'Platform audit', () => import('@/app/pages/platform/platform-admin/AuditPage')),
  platformPage(P.auditEvent, 'Audit event', () => import('@/app/pages/platform/platform-admin/AuditEventPage')),
  platformPage(P.settings, 'Platform settings', () => import('@/app/pages/platform/platform-admin/SettingsPage')),
  platformPage(P.securityDefaults, 'Security & support defaults', () => import('@/app/pages/platform/platform-admin/SecurityDefaultsPage')),
];

export const platformAdminRoutes: RouteObject = withBackendErrors(roleArea('PLATFORM_ADMIN', pages));
