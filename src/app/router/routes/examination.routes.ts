import type { RouteObject } from 'react-router-dom';
import { navItemsForDomain } from '@/app/layouts/navigation';
import { lazyPage } from '../lazyPage';
import { PATHS } from '../paths';
import type { RouteMeta } from '../types';
import { toModuleRoutes } from './moduleRoutes';

/** Examination routes: reviews, external examiners, defenses, repository. */
const BUILT = [PATHS.examination.reviews];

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
  ...toModuleRoutes(navItemsForDomain('examination'), BUILT),
];
