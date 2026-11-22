import type { RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import type { ReservedPage } from '../moduleRoutes';
import { roleArea } from '../platform/helpers';

const P = PATHS.academic;

/**
 * Internal academic workspace for supervisors and heads of department (Figma 07).
 * Owner: Developer B. Register each page here as it is built, e.g.
 * platformPage(P.dashboard, 'Dashboard', () => import('@/app/pages/lifecycle/academic/DashboardPage')),
 */
const pages: RouteObject[] = [];

/** Screens outside the menu. Each shows "not built yet" until it is added to `pages`. */
const reserved: ReservedPage[] = [
  [P.student, 'Student'],
  [P.researchCase, 'Research case'],
  [P.review, 'Review'],
  [P.clearance, 'Department clearance'],
  [P.nominateExaminers, 'Nominate examiners'],
  [P.record, 'Repository record'],
];

export const academicRoutes: RouteObject = roleArea(['SUPERVISOR', 'HOD'], pages, reserved, 'lifecycle');
