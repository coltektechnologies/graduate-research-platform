import type { RouteObject } from 'react-router-dom';
import { navItemsForDomain } from '@/app/layouts/navigation';
import { examinerRoutes } from './examination/examiner.routes';
import { graduateSchoolRoutes } from './examination/graduateSchool.routes';
import { toModuleRoutes } from './moduleRoutes';

/** Examination routes: external examiner and Graduate School workspaces. */
export const examinationRoutes: RouteObject[] = [
  ...toModuleRoutes(navItemsForDomain('examination')),
  graduateSchoolRoutes,
  examinerRoutes,
];
