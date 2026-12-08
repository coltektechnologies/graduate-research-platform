import type { RouteObject } from 'react-router-dom';
import { lazyPage } from '@/app/router/lazyPage';
import { PATHS } from '@/app/router/paths';
import type { RouteMeta } from '@/app/router/types';
import type { ReservedPage } from '../moduleRoutes';
import { roleArea } from '../platform/helpers';

const P = PATHS.student;

/** A lazily loaded student workspace page. */
const page = (path: string, title: string, loader: () => Promise<Record<string, unknown>>, description?: string): RouteObject => ({
  path,
  lazy: lazyPage(loader),
  handle: { title, description, domain: 'lifecycle' } satisfies RouteMeta,
});

/**
 * Student workspace (Figma 06). Owner: Developer B.
 * Register each page here as it is built.
 */
const pages: RouteObject[] = [
  page(P.dashboard, 'Dashboard', () => import('@/app/pages/lifecycle/student/DashboardPage'), 'Your current stage, next actions and timing context.'),
  page(P.researchCases, 'Research cases', () => import('@/app/pages/lifecycle/student/ResearchCasesPage'), 'Your research case, submissions and versions.'),
  page(P.researchCase, 'Research case', () => import('@/app/pages/lifecycle/student/ResearchCasePage')),
  page(P.title, 'Research title', () => import('@/app/pages/lifecycle/student/ResearchTitlePage')),
  page(P.workingDraft, 'Working draft', () => import('@/app/pages/lifecycle/student/WorkingDraftPage')),
  page(P.versions, 'Submissions', () => import('@/app/pages/lifecycle/student/SubmissionsPage')),
  page(P.newSubmission, 'Formal thesis submission', () => import('@/app/pages/lifecycle/student/NewSubmissionPage')),
  page(P.submission, 'Submission', () => import('@/app/pages/lifecycle/student/SubmissionPage')),
  page(P.corrections, 'Corrections', () => import('@/app/pages/lifecycle/student/CorrectionsPage')),
  page(P.defense, 'Defense & completion', () => import('@/app/pages/lifecycle/student/DefensePage')),
  page(P.reviews, 'Reviews', () => import('@/app/pages/lifecycle/student/StudentReviewsPage'), 'Feedback from supervisors and examiners.'),
  page(P.review, 'Review detail', () => import('@/app/pages/lifecycle/student/StudentReviewPage')),
  page(P.repository, 'Repository', () => import('@/app/pages/lifecycle/student/RepositoryPage'), 'Discover completed institutional research.'),
  page(P.record, 'Repository record', () => import('@/app/pages/lifecycle/student/RepositoryRecordPage')),
];

/** Screens outside the menu. Each shows "not built yet" until it is added to `pages`. */
const reserved: ReservedPage[] = [
  [P.intentToSubmit, 'Intent to submit'],
  [P.deposit, 'Repository deposit'],
];

export const studentRoutes: RouteObject = roleArea('STUDENT', pages, reserved, 'lifecycle');
