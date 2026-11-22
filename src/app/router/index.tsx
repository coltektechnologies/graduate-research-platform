import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { AccountShell } from '@/app/layouts/AccountShell';
import { AppShell } from '@/app/layouts/AppShell';
import { PageLoader } from '@/app/layouts/PageLoader';
import { RootLayout } from '@/app/layouts/RootLayout';
import { RouteErrorPage } from '@/app/pages/RouteErrorPage';
import { lazyPage } from './lazyPage';
import { PATHS } from './paths';
import { examinationRoutes, lifecycleRoutes, platformAccountRoutes, platformPublicRoutes, platformRoutes } from './routes';
import { RoleHomeRedirect } from './RoleHomeRedirect';

/**
 * Central route tree:
 *   RootLayout
 *   ├── public platform routes (website, sign in, design system)
 *   ├── AccountShell → account pages
 *   ├── AppShell → platform + lifecycle + examination routes
 *   └── 404
 */
export const routes: RouteObject[] = [
  {
    path: PATHS.platform.home,
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <PageLoader fullScreen />,
    children: [
      ...platformPublicRoutes,
      {
        element: <AccountShell />,
        children: platformAccountRoutes,
      },
      {
        element: <AppShell />,
        children: [
          { path: PATHS.platform.app, element: <RoleHomeRedirect /> },
          ...platformRoutes,
          ...lifecycleRoutes,
          ...examinationRoutes,
        ],
      },
      {
        path: PATHS.notFound,
        lazy: lazyPage(() => import('@/app/pages/NotFoundPage')),
      },
    ],
  },
];

export const router = createBrowserRouter(routes);

export { buildPath, PATHS } from './paths';
export { lazyPage } from './lazyPage';
export { useRouteMeta } from './useRouteMeta';
export type { ModuleRouteDefinition, RouteMeta } from './types';
