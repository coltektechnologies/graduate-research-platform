import type { RouteObject } from 'react-router-dom';
import { navItemsForDomain } from '@/app/layouts/navigation';
import { lazyPage } from '../lazyPage';
import { PATHS } from '../paths';
import type { RouteMeta } from '../types';
import { toModuleRoutes } from './moduleRoutes';

/** Examination routes: reviews, external examiners, defenses, repository. */
const BUILT = [PATHS.examination.reviews];
const validationQueuePage = lazyPage(() => import('@/app/pages/examination/graduate-school/SubmissionValidationPage'));
const validationDetailPage = lazyPage(() => import('@/app/pages/examination/graduate-school/SubmissionValidationDetailPage'));
const externalDispatchPage = lazyPage(() => import('@/app/pages/examination/graduate-school/ExternalDispatchPage'));
const externalDispatchDetailPage = lazyPage(() => import('@/app/pages/examination/graduate-school/ExternalDispatchDetailPage'));
const externalReportPage = lazyPage(() => import('@/app/pages/examination/graduate-school/ExternalReportPage'));
const externalIdentityPage = lazyPage(() => import('@/app/pages/examination/graduate-school/ExternalIdentityPage'));
const assignExternalExaminerPage = lazyPage(() => import('@/app/pages/examination/graduate-school/AssignExternalExaminerPage'));
const externalInvitationsPage = lazyPage(() => import('@/app/pages/examination/graduate-school/ExternalInvitationsPage'));
const externalInvitationRecoveryPage = lazyPage(() => import('@/app/pages/examination/graduate-school/ExternalInvitationRecoveryPage'));
const defensesPage = lazyPage(() => import('@/app/pages/examination/DefensesPage'));
const defenseCreatePage = lazyPage(() => import('@/app/pages/examination/DefenseCreatePage'));
const defenseSessionDetailPage = lazyPage(() => import('@/app/pages/examination/DefenseSessionDetailPage'));
const defenseOutcomePage = lazyPage(() => import('@/app/pages/examination/DefenseOutcomePage'));
const defenseReschedulePage = lazyPage(() => import('@/app/pages/examination/DefenseReschedulePage'));
const defenseRedefensePage = lazyPage(() => import('@/app/pages/examination/DefenseRedefensePage'));
const defenseSessionActionsPage = lazyPage(() => import('@/app/pages/examination/DefenseSessionActionsPage'));
const repositoryProcessingPage = lazyPage(() => import('@/app/pages/examination/RepositoryProcessingPage'));
const repositoryRecordProcessingPage = lazyPage(() => import('@/app/pages/examination/RepositoryRecordProcessingPage'));

export const examinationRoutes: RouteObject[] = [
  {
    path: PATHS.examination.reviews,
    lazy: lazyPage(() =>
      import('@/app/pages/examination/graduate-school/GraduateSchoolDashboardPage'),
    ),
    handle: {
      title: 'Graduate School dashboard',
      domain: 'examination',
    } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.submissionValidation,
    lazy: validationQueuePage,
    handle: { title: 'Submission validation', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.submissionValidationDetail,
    lazy: validationDetailPage,
    handle: { title: 'Submission validation', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.externalAssignments,
    lazy: externalDispatchPage,
    handle: { title: 'External dispatch', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.externalReport,
    lazy: externalReportPage,
    handle: { title: 'Process external report', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.externalAssignmentDetail,
    lazy: externalDispatchDetailPage,
    handle: { title: 'External dispatch', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.externalIdentity,
    lazy: externalIdentityPage,
    handle: { title: 'Resolve external identity', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.assignExternalExaminer,
    lazy: assignExternalExaminerPage,
    handle: { title: 'Assign external examiner', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.externalInvitations,
    lazy: externalInvitationsPage,
    handle: { title: 'External invitations', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.externalInvitationRecovery,
    lazy: externalInvitationRecoveryPage,
    handle: { title: 'Recover external assignment', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.defenses,
    lazy: defensesPage,
    handle: { title: 'Defenses', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.defenseCreate,
    lazy: defenseCreatePage,
    handle: { title: 'Create defense session', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.defenseSessionActions,
    lazy: defenseSessionActionsPage,
    handle: { title: 'Postpone or cancel session', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.defenseSession,
    lazy: defenseSessionDetailPage,
    handle: { title: 'Defense session', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.defenseOutcome,
    lazy: defenseOutcomePage,
    handle: { title: 'Record defense outcome', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.defenseReschedule,
    lazy: defenseReschedulePage,
    handle: { title: 'Reschedule defense', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.defenseRedefense,
    lazy: defenseRedefensePage,
    handle: { title: 'Create re-defense attempt', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.repository,
    lazy: repositoryProcessingPage,
    handle: { title: 'Repository processing', domain: 'examination' } satisfies RouteMeta,
  },
  {
    path: PATHS.examination.repositoryProcess,
    lazy: repositoryRecordProcessingPage,
    handle: { title: 'Process repository record', domain: 'examination' } satisfies RouteMeta,
  },
  ...toModuleRoutes(navItemsForDomain('examination'), [
    ...BUILT,
    PATHS.examination.externalAssignments,
    PATHS.examination.defenses,
    PATHS.examination.repository,
  ]),
import { examinerRoutes } from './examination/examiner.routes';
import { graduateSchoolRoutes } from './examination/graduateSchool.routes';
import { toModuleRoutes } from './moduleRoutes';

/** Examination routes: external examiner and Graduate School workspaces. */
export const examinationRoutes: RouteObject[] = [
  ...toModuleRoutes(navItemsForDomain('examination')),
  graduateSchoolRoutes,
  examinerRoutes,
];
