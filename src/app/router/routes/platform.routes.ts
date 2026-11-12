import type { RouteObject } from 'react-router-dom';
import { navItemsForDomain } from '@/app/layouts/navigation';
import { lazyPage } from '../lazyPage';
import { PATHS } from '../paths';
import type { RouteMeta } from '../types';
import { toModuleRoutes } from './moduleRoutes';

/** Public platform routes — rendered without the app shell. */
export const platformPublicRoutes: RouteObject[] = [
  {
    index: true,
    lazy: lazyPage(() => import('@/app/pages/platform/LandingPage')),
    handle: { title: 'Welcome', domain: 'platform' } satisfies RouteMeta,
  },
  {
    path: PATHS.platform.designSystem,
    lazy: lazyPage(() => import('@/app/pages/platform/DesignSystemPage')),
    handle: { title: 'Design system', domain: 'platform' } satisfies RouteMeta,
  },
];

/** Authenticated platform routes — rendered inside the app shell. */
export const platformRoutes: RouteObject[] = [
  ...toModuleRoutes(navItemsForDomain('platform')),
  {
    path: PATHS.platform.profile,
    lazy: lazyPage(() => import('@/app/pages/ModulePlaceholderPage')),
    handle: { title: 'Profile', description: 'Your personal details and academic record.', domain: 'platform' } satisfies RouteMeta,
  },
];
