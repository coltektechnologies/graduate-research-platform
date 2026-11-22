import type { RouteObject } from 'react-router-dom';
import { navItemsForDomain } from '@/app/layouts/navigation';
import { academicRoutes } from './lifecycle/academic.routes';
import { studentRoutes } from './lifecycle/student.routes';
import { toModuleRoutes } from './moduleRoutes';

/** Research lifecycle routes: student and internal academic workspaces. */
export const lifecycleRoutes: RouteObject[] = [
  studentRoutes,
  academicRoutes,
  ...toModuleRoutes(navItemsForDomain('lifecycle')),
];
