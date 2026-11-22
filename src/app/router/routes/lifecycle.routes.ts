import type { RouteObject } from 'react-router-dom';
import { navItemsForDomain } from '@/app/layouts/navigation';
import { lazyPage } from '../lazyPage';
import { PATHS } from '../paths';
import type { RouteMeta } from '../types';
import { toModuleRoutes } from './moduleRoutes';

/** Research lifecycle routes: students, research cases, supervision. */
const studentListPage = lazyPage(() => import('@/app/pages/lifecycle/StudentsPage'));
const studentProfilePage = lazyPage(() => import('@/app/pages/lifecycle/StudentProfilePage'));
const addEnrolmentPage = lazyPage(() => import('@/app/pages/lifecycle/AddEnrolmentPage'));
const researchCasesPage = lazyPage(() => import('@/app/pages/lifecycle/ResearchCasesPage'));
const researchCaseDetailPage = lazyPage(() => import('@/app/pages/lifecycle/ResearchCaseDetailPage'));
const activateResearchCasePage = lazyPage(() => import('@/app/pages/lifecycle/ActivateResearchCasePage'));
const correctionCyclePage = lazyPage(() => import('@/app/pages/lifecycle/CorrectionCyclePage'));
const correctionClearancePage = lazyPage(() => import('@/app/pages/lifecycle/CorrectionClearancePage'));
const finalApprovalPage = lazyPage(() => import('@/app/pages/lifecycle/FinalApprovalPage'));
const supervisorProfilePage = lazyPage(() => import('@/app/pages/lifecycle/SupervisorProfilePage'));
const assignSupervisorsPage = lazyPage(() => import('@/app/pages/lifecycle/AssignSupervisorsPage'));
const reassignSupervisorPage = lazyPage(() => import('@/app/pages/lifecycle/ReassignSupervisorPage'));
const supervisorsPage = lazyPage(() => import('@/app/pages/lifecycle/SupervisorsPage'));

const studentRoutes: RouteObject[] = [
  {
    path: PATHS.lifecycle.researchCases,
    lazy: researchCasesPage,
    handle: {
      title: 'Research cases',
      description: 'End-to-end graduate research cases organized by stage, action owner and attention.',
      domain: 'lifecycle',
    } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.activateResearchCase,
    lazy: activateResearchCasePage,
    handle: { title: 'Activate research case', domain: 'lifecycle' } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.assignSupervisors,
    lazy: assignSupervisorsPage,
    handle: { title: 'Assign internal supervisors', domain: 'lifecycle' } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.reassignSupervisor,
    lazy: reassignSupervisorPage,
    handle: { title: 'Reassign supervisor', domain: 'lifecycle' } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.researchCase,
    lazy: researchCaseDetailPage,
    handle: { title: 'Research case', domain: 'lifecycle' } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.correctionCycle,
    lazy: correctionCyclePage,
    handle: { title: 'Correction cycle operations', domain: 'lifecycle' } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.correctionClearance,
    lazy: correctionClearancePage,
    handle: { title: 'Post-defense correction clearance', domain: 'lifecycle' } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.finalApproval,
    lazy: finalApprovalPage,
    handle: { title: 'Academic final approval', domain: 'lifecycle' } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.students,
    lazy: studentListPage,
    handle: {
      title: 'Students',
      description: 'Institution-local student profiles and programme-specific enrolments.',
      domain: 'lifecycle',
    } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.studentProfile,
    lazy: studentProfilePage,
    handle: { title: 'Student profile', domain: 'lifecycle' } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.newEnrolment,
    lazy: addEnrolmentPage,
    handle: { title: 'Add enrolment', domain: 'lifecycle' } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.studentEnrolment,
    lazy: addEnrolmentPage,
    handle: { title: 'Add enrolment', domain: 'lifecycle' } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.supervisorProfile,
    lazy: supervisorProfilePage,
    handle: { title: 'Supervisor profile', domain: 'lifecycle' } satisfies RouteMeta,
  },
  {
    path: PATHS.lifecycle.supervisors,
    lazy: supervisorsPage,
    handle: { title: 'Supervisors', description: 'Internal academic profiles and workload.', domain: 'lifecycle' } satisfies RouteMeta,
  },
];

export const lifecycleRoutes: RouteObject[] = [
  ...studentRoutes,
  ...toModuleRoutes(navItemsForDomain('lifecycle'), [
    PATHS.lifecycle.students,
    PATHS.lifecycle.researchCases,
    PATHS.lifecycle.supervisors,
  ]),
import { academicRoutes } from './lifecycle/academic.routes';
import { studentRoutes } from './lifecycle/student.routes';
import { toModuleRoutes } from './moduleRoutes';

/** Research lifecycle routes: student and internal academic workspaces. */
export const lifecycleRoutes: RouteObject[] = [
  studentRoutes,
  academicRoutes,
  ...toModuleRoutes(navItemsForDomain('lifecycle')),
];
