import { createElement } from 'react';
import type { RouteObject } from 'react-router-dom';
import { areaItemsForRole } from '@/app/layouts/navigation';
import type { RoleKey } from '@/shared/types/platform';
import { lazyPage } from '@/app/router/lazyPage';
import { RoleGate } from '@/app/router/RoleGate';
import type { RouteMeta } from '@/app/router/types';
import { toModuleRoutes, toReservedRoutes, type ReservedPage } from '@/app/router/routes/moduleRoutes';

type PageLoader = () => Promise<Record<string, unknown>>;

/** A lazily loaded platform page with its title for the browser tab. */
export const platformPage = (
  path: string,
  title: string,
  loader: PageLoader,
  description?: string,
  meta: Pick<RouteMeta, 'crumb' | 'layout'> = {},
): RouteObject => ({
  path,
  lazy: lazyPage(loader),
  handle: { title, description, domain: 'platform', ...meta } satisfies RouteMeta,
});

/**
 * Routes for a role's workspace, open only to the given role(s).
 * Menu items and reserved screens without a built page fall back to the
 * placeholder page, so every link works from day one.
 */
export const roleArea = (
  roles: RoleKey | readonly RoleKey[],
  pages: RouteObject[],
  reserved: readonly ReservedPage[] = [],
  domain: RouteMeta['domain'] = 'platform',
): RouteObject => {
  const allowed = typeof roles === 'string' ? [roles] : roles;
  const builtPaths = pages.map((page) => page.path).filter((path): path is string => Boolean(path));
  const items = areaItemsForRole(allowed[0] ?? 'STUDENT');
  return {
    element: createElement(RoleGate, { roles: allowed }),
    children: [...pages, ...toModuleRoutes(items, builtPaths), ...toReservedRoutes(reserved, domain, builtPaths)],
  };
};
