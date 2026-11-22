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

const studentRoutes: RouteObject[] = [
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
];

export const lifecycleRoutes: RouteObject[] = [
  ...studentRoutes,
  ...toModuleRoutes(navItemsForDomain('lifecycle'), [PATHS.lifecycle.students]),
];
