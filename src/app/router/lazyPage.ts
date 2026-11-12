import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router-dom';

type PageModule = Record<string, unknown>;

/**
 * Code-split a page for React Router's `lazy` route property.
 *
 *   { path: PATHS.lifecycle.students, lazy: lazyPage(() => import('@/app/pages/lifecycle/StudentsPage')) }
 *
 * Pass `exportName` when the page is a named export instead of the default.
 */
export function lazyPage(loader: () => Promise<PageModule>, exportName = 'default'): NonNullable<RouteObject['lazy']> {
  return async () => {
    const module = await loader();
    const Component = module[exportName] as ComponentType | undefined;
    if (!Component) {
      throw new Error(`lazyPage: export "${exportName}" was not found in the loaded module.`);
    }
    return { Component };
  };
}
