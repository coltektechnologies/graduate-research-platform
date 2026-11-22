import type { RouteObject } from 'react-router-dom';
import type { NavItem } from '@/app/layouts/navigation';
import { lazyPage } from '../lazyPage';
import type { RouteMeta } from '../types';

const placeholderPage = lazyPage(() => import('@/app/pages/ModulePlaceholderPage'));

/**
 * Generates "not yet built" routes for navigation items.
 * Paths listed in `skip` already have a real page and are left out.
 */
export const toModuleRoutes = (items: NavItem[], skip: string[] = []): RouteObject[] =>
  items
    .filter((item) => !skip.includes(item.to))
    .map((item) => ({
      path: item.to,
      lazy: placeholderPage,
      handle: {
        title: item.title,
        description: item.description,
        icon: item.icon,
        domain: item.domain,
      } satisfies RouteMeta,
    }));

/** A screen that has an address but no page yet: [path, title]. */
export type ReservedPage = readonly [path: string, title: string];

/**
 * "Not yet built" routes for screens that are not in the menu, such as
 * detail pages. Paths listed in `skip` already have a real page.
 */
export const toReservedRoutes = (
  entries: readonly ReservedPage[],
  domain: RouteMeta['domain'],
  skip: string[] = [],
): RouteObject[] =>
  entries
    .filter(([path]) => !skip.includes(path))
    .map(([path, title]) => ({
      path,
      lazy: placeholderPage,
      handle: { title, domain } satisfies RouteMeta,
    }));
