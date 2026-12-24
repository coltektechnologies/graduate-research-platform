import type { RouteObject } from 'react-router-dom';
import { lazyPage } from '@/app/router/lazyPage';
import { PATHS } from '@/app/router/paths';
import type { RouteMeta } from '@/app/router/types';
import type { ReservedPage } from '../moduleRoutes';
import { roleArea } from '../platform/helpers';

const P = PATHS.academic;

/** A lazily loaded academic workspace page. */
const page = (path: string, title: string, loader: () => Promise<Record<string, unknown>>, description?: string): RouteObject => ({
  path,
  lazy: lazyPage(loader),
  handle: { title, description, domain: 'lifecycle' } satisfies RouteMeta,
});

/**
 * Internal academic workspace for supervisors and heads of department (Figma 07).
 * Owner: Developer B. Register each page here as it is built.
 */
const pages: RouteObject[] = [
  page(P.dashboard, 'Academic dashboard', () => import('@/app/pages/lifecycle/academic/DashboardPage'), 'Supervision workload and items needing action.'),
  page(P.students, 'Students', () => import('@/app/pages/lifecycle/academic/StudentsPage'), 'Students you supervise or oversee.'),
  page(P.student, 'Student', () => import('@/app/pages/lifecycle/academic/StudentPage')),
  page(P.researchCase, 'Student research case', () => import('@/app/pages/lifecycle/academic/ResearchCasePage')),
  page(P.titleReview, 'Research title review', () => import('@/app/pages/lifecycle/academic/TitleReviewPage')),
  page(P.externalContext, 'External report & correction context', () => import('@/app/pages/lifecycle/academic/ExternalContextPage')),
  page(P.clearance, 'Department clearance', () => import('@/app/pages/lifecycle/academic/ClearancePage')),
  page(P.reviews, 'Reviews', () => import('@/app/pages/lifecycle/academic/ReviewsPage'), 'Drafts and submissions waiting for your review.'),
  page(P.review, 'Review workspace', () => import('@/app/pages/lifecycle/academic/ReviewPage')),
  page(P.correction, 'Correction verification', () => import('@/app/pages/lifecycle/academic/CorrectionPage')),
  page(P.postDefenseVerifications, 'Post-defense verification', () => import('@/app/pages/lifecycle/academic/PostDefenseVerificationsPage'), 'Corrected final theses to verify after the defense.'),
  page(P.postDefenseVerification, 'Post-defense verification', () => import('@/app/pages/lifecycle/academic/PostDefenseVerificationPage')),
  page(P.repository, 'Repository', () => import('@/app/pages/lifecycle/academic/RepositoryPage'), 'Authorized institutional research discovery.'),
  page(P.record, 'Repository record', () => import('@/app/pages/lifecycle/academic/RepositoryRecordPage')),
];

/** Screens outside the menu. Each shows "not built yet" until it is added to `pages`. */
const reserved: ReservedPage[] = [[P.nominateExaminers, 'Nominate examiners']];

export const academicRoutes: RouteObject = roleArea(['SUPERVISOR', 'HOD'], pages, reserved, 'lifecycle');
