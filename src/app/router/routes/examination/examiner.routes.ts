import type { RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import type { ReservedPage } from '../moduleRoutes';
import { platformPage, roleArea } from '../platform/helpers';

const P = PATHS.examiner;

/** External examiner workspace (Figma 07). */
const pages: RouteObject[] = [
  platformPage(P.dashboard, 'Examination assignments', () => import('@/app/pages/examination/examiner/DashboardPage')),
  platformPage(P.assignments, 'Assignments', () => import('@/app/pages/examination/examiner/DashboardPage')),
  platformPage(P.assignment, 'Examination assignment', () => import('@/app/pages/examination/examiner/AssignmentPage')),
];

/** Screens outside the menu. Each shows "not built yet" until it is added to `pages`. */
const reserved: ReservedPage[] = [
  [P.assessment, 'Assessment'],
  [P.recommendation, 'Recommendation'],
  [P.defense, 'Defense'],
];

export const examinerRoutes: RouteObject = roleArea('EXAMINER', pages, reserved, 'examination');
