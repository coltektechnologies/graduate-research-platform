import type { RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import type { ReservedPage } from '../moduleRoutes';
import { roleArea } from '../platform/helpers';

const P = PATHS.student;

/**
 * Student workspace (Figma 06). Owner: Developer B.
 * Register each page here as it is built, e.g.
 * platformPage(P.dashboard, 'Dashboard', () => import('@/app/pages/lifecycle/student/DashboardPage')),
 */
const pages: RouteObject[] = [];

/** Screens outside the menu. Each shows "not built yet" until it is added to `pages`. */
const reserved: ReservedPage[] = [
  [P.researchCase, 'Research case'],
  [P.newSubmission, 'New submission'],
  [P.submission, 'Submission'],
  [P.versions, 'Versions'],
  [P.intentToSubmit, 'Intent to submit'],
  [P.corrections, 'Corrections'],
  [P.review, 'Review'],
  [P.deposit, 'Repository deposit'],
  [P.record, 'Repository record'],
];

export const studentRoutes: RouteObject = roleArea('STUDENT', pages, reserved, 'lifecycle');
