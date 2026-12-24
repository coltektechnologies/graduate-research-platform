import type { RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { platformPage, roleArea } from './helpers';
import { withBackendErrors } from './withBackendErrors';

const P = PATHS.institutionAdmin;

/** Institution Admin workspace. */
const pages: RouteObject[] = [
  platformPage(P.dashboard, 'Institution administration', () => import('@/app/pages/platform/institution-admin/DashboardPage')),
  platformPage(P.users, 'Users', () => import('@/app/pages/platform/institution-admin/UsersPage')),
  platformPage(P.inviteUser, 'Invite user', () => import('@/app/pages/platform/institution-admin/InviteUserPage')),
  platformPage(P.membership, 'Membership', () => import('@/app/pages/platform/institution-admin/MembershipPage')),
  platformPage(P.membershipRoles, 'Roles & scopes', () => import('@/app/pages/platform/institution-admin/RolesPage')),
  platformPage(P.membershipSuspension, 'Membership suspension', () => import('@/app/pages/platform/institution-admin/MembershipSuspensionPage')),
  platformPage(P.membershipDeactivation, 'Deactivate membership', () => import('@/app/pages/platform/institution-admin/DeactivatePage')),
  platformPage(P.profileChanges, 'Profile change requests', () => import('@/app/pages/platform/institution-admin/ProfileChangesPage')),
  platformPage(P.profileChange, 'Review profile change', () => import('@/app/pages/platform/institution-admin/ProfileChangePage')),
  platformPage(P.academicSetup, 'Academic setup', () => import('@/app/pages/platform/institution-admin/AcademicSetupPage')),
  platformPage(P.schools, 'Schools / Faculties', () => import('@/app/pages/platform/institution-admin/SchoolsPage')),
  platformPage(P.departments, 'Departments', () => import('@/app/pages/platform/institution-admin/DepartmentsPage')),
  platformPage(P.programmes, 'Programmes', () => import('@/app/pages/platform/institution-admin/ProgrammesPage')),
  platformPage(P.programme, 'Programme configuration', () => import('@/app/pages/platform/institution-admin/ProgrammePage')),
  platformPage(P.academicYears, 'Academic years & terms', () => import('@/app/pages/platform/institution-admin/AcademicYearsPage')),
  platformPage(P.workflows, 'Workflows & policy', () => import('@/app/pages/platform/institution-admin/WorkflowsPage')),
  platformPage(P.terminology, 'Terminology & labels', () => import('@/app/pages/platform/institution-admin/TerminologyPage')),
  platformPage(P.deadlines, 'Review deadlines & escalations', () => import('@/app/pages/platform/institution-admin/DeadlinesPage')),
  platformPage(P.correctionRouting, 'External correction routing', () => import('@/app/pages/platform/institution-admin/CorrectionRoutingPage')),
  platformPage(P.defenseOutcomes, 'Defense outcome labels', () => import('@/app/pages/platform/institution-admin/DefenseOutcomesPage')),
  platformPage(P.repositoryDefaults, 'Repository visibility defaults', () => import('@/app/pages/platform/institution-admin/RepositoryDefaultsPage')),
  platformPage(P.branding, 'Branding & contacts', () => import('@/app/pages/platform/institution-admin/BrandingPage')),
  platformPage(P.supervisionRule, 'Supervision rule', () => import('@/app/pages/platform/institution-admin/SupervisionRulePage')),
  platformPage(P.reminders, 'Reminder rules', () => import('@/app/pages/platform/institution-admin/RemindersPage')),
  platformPage(P.reports, 'Reports', () => import('@/app/pages/platform/institution-admin/ReportsPage')),
  platformPage(P.exports, 'Exports', () => import('@/app/pages/platform/institution-admin/ExportsPage')),
  platformPage(P.support, 'Support inbox', () => import('@/app/pages/platform/institution-admin/SupportInboxPage')),
  platformPage(P.supportTicket, 'Support ticket', () => import('@/app/pages/platform/institution-admin/TicketPage')),
  platformPage(P.supportAccess, 'Support access', () => import('@/app/pages/platform/institution-admin/AccessHubPage')),
  platformPage(P.supportAccessRequest, 'Access request', () => import('@/app/pages/platform/institution-admin/AccessRequestPage')),
  platformPage(P.supportSession, 'Support session', () => import('@/app/pages/platform/institution-admin/SupportSessionPage')),
  platformPage(P.audit, 'Audit', () => import('@/app/pages/platform/institution-admin/AuditPage')),
  platformPage(P.auditEvent, 'Audit event', () => import('@/app/pages/platform/institution-admin/AuditEventPage')),
];

export const institutionAdminRoutes: RouteObject = withBackendErrors(roleArea('INSTITUTION_ADMIN', pages));
