import type { RouteObject } from 'react-router-dom';
import type { NavItem } from '@/app/layouts/navigation';
import { lazyPage } from '../lazyPage';
import type { RouteMeta } from '../types';

const placeholderPage = lazyPage(() => import('@/app/pages/ModulePlaceholderPage'));

/**
 * Generates "not yet built" routes for navigation items. When a module is
 * implemented, replace its entry in the group's route file with a real page.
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
        icon: item.id,
        domain: item.domain,
      } satisfies RouteMeta,
    }));
