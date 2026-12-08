import type { RouteObject } from 'react-router-dom';
import { navItemsForDomain } from '@/app/layouts/navigation';
import { WebsiteLayout } from '@/app/layouts/WebsiteLayout';
import { lazyPage } from '../lazyPage';
import { PATHS } from '../paths';
import type { RouteMeta } from '../types';
import { toModuleRoutes } from './moduleRoutes';
import { accountRoutes } from './platform/account.routes';
import { authRoutes } from './platform/auth.routes';
import { platformPage } from './platform/helpers';
import { institutionAdminRoutes } from './platform/institutionAdmin.routes';
import { operationsRoutes } from './platform/operations.routes';
import { platformAdminRoutes } from './platform/platformAdmin.routes';
import { platformSupportRoutes } from './platform/platformSupport.routes';

const websitePage = (path: string | undefined, title: string, loader: () => Promise<Record<string, unknown>>): RouteObject => ({
  ...(path ? { path } : { index: true }),
  lazy: lazyPage(loader),
  handle: { title, domain: 'platform' } satisfies RouteMeta,
});

/** Public website pages, all sharing the website header and footer. */
export const websiteRoutes: RouteObject[] = [
  {
    Component: WebsiteLayout,
    children: [
      websitePage(undefined, 'Welcome', () => import('@/app/pages/platform/website/HomePage')),
      websitePage(PATHS.website.product, 'Product', () => import('@/app/pages/platform/website/ProductPage')),
      websitePage(PATHS.website.howItWorks, 'How it works', () => import('@/app/pages/platform/website/HowItWorksPage')),
      websitePage(PATHS.website.universities, 'For universities', () => import('@/app/pages/platform/website/UniversitiesPage')),
      websitePage(PATHS.website.repository, 'Repository', () => import('@/app/pages/platform/website/RepositoryPage')),
      websitePage(PATHS.website.security, 'Security', () => import('@/app/pages/platform/website/SecurityPage')),
      websitePage(PATHS.website.about, 'About', () => import('@/app/pages/platform/website/AboutPage')),
    ],
  },
];

/** Public pages without the app shell. */
export const platformPublicRoutes: RouteObject[] = [
  ...websiteRoutes,
  ...authRoutes,
  platformPage(PATHS.platform.designSystem, 'Design system', () => import('@/app/pages/platform/DesignSystemPage')),
  platformPage(PATHS.platform.mockSession, 'Sample accounts', () => import('@/app/pages/platform/MockSessionPage')),
];

/** Shared workspace pages used by every institution role. */
const workspacePages: RouteObject[] = [
  platformPage(PATHS.platform.notifications, 'Notifications', () => import('@/app/pages/platform/NotificationsPage')),
  platformPage(PATHS.help.home, 'Help & support', () => import('@/app/pages/platform/help/HelpHomePage')),
  platformPage(PATHS.help.newRequest, 'New request', () => import('@/app/pages/platform/help/NewRequestPage')),
  platformPage(PATHS.help.requests, 'My requests', () => import('@/app/pages/platform/help/RequestsPage')),
  platformPage(PATHS.help.requestDetail, 'Request', () => import('@/app/pages/platform/help/RequestPage')),
];

/** Signed-in platform pages, shown inside the app shell. */
export const platformRoutes: RouteObject[] = [
  {
    path: PATHS.platform.administration,
    lazy: lazyPage(() => import('@/app/pages/platform/AdministrationPage')),
    handle: { title: 'Administration', domain: 'platform' } satisfies RouteMeta,
  },
  {
    path: PATHS.platform.graduation,
    lazy: lazyPage(() => import('@/app/pages/platform/GraduationQueuePage')),
    handle: { title: 'Graduation queue', domain: 'platform' } satisfies RouteMeta,
  },
  ...toModuleRoutes(navItemsForDomain('platform'), [
    PATHS.platform.administration,
    PATHS.platform.graduation,
  ]),
  {
    path: PATHS.platform.profile,
    lazy: lazyPage(() => import('@/app/pages/ModulePlaceholderPage')),
    handle: { title: 'Profile', description: 'Your personal details and academic record.', domain: 'platform' } satisfies RouteMeta,
  },
  ...workspacePages,
  ...toModuleRoutes(
    navItemsForDomain('platform'),
    workspacePages.map((page) => page.path ?? ''),
  ),
  platformAdminRoutes,
  institutionAdminRoutes,
  platformSupportRoutes,
  operationsRoutes,
];

/** Account pages, shown in the account frame instead of the app shell. */
export const platformAccountRoutes: RouteObject[] = accountRoutes;
