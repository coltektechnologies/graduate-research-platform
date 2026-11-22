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
  ...toModuleRoutes(navItemsForDomain('examination'), [...BUILT, PATHS.examination.externalAssignments]),
];
