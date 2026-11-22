import type { RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import type { ReservedPage } from '../moduleRoutes';
import { roleArea } from '../platform/helpers';

const P = PATHS.examiner;

/**
 * External examiner workspace (Figma 07). Owner: Developer C.
 * Register each page here as it is built, e.g.
 * platformPage(P.dashboard, 'Dashboard', () => import('@/app/pages/examination/examiner/DashboardPage')),
 */
const pages: RouteObject[] = [];

/** Screens outside the menu. Each shows "not built yet" until it is added to `pages`. */
const reserved: ReservedPage[] = [
  [P.assignment, 'Assignment'],
  [P.assessment, 'Assessment'],
  [P.recommendation, 'Recommendation'],
  [P.defense, 'Defense'],
];

export const examinerRoutes: RouteObject = roleArea('EXAMINER', pages, reserved, 'examination');
