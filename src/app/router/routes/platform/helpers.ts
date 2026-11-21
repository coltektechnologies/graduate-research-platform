import { createElement } from "react";
import type { RouteObject } from "react-router-dom";
import { sectionsForRole } from "@/app/layouts/navigation";
import type { RoleKey } from "@/shared/types/platform";
import { lazyPage } from "@/app/router/lazyPage";
import { RoleGate } from "@/app/router/RoleGate";
import type { RouteMeta } from "@/app/router/types";
import { toModuleRoutes } from "@/app/router/routes/moduleRoutes";

type PageLoader = () => Promise<Record<string, unknown>>;
type NavItems = Parameters<typeof toModuleRoutes>[0];

const getSectionsForRole = sectionsForRole as (
  role: RoleKey,
) => readonly { items: NavItems }[];

/** A lazily loaded platform page with its title for the browser tab. */
export const platformPage = (
  path: string,
  title: string,
  loader: PageLoader,
  description?: string,
): RouteObject => ({
  path,
  lazy: lazyPage(loader),
  handle: { title, description, domain: "platform" } satisfies RouteMeta,
});

/**
 * Routes for one role's workspace. Pages that are not built yet fall back to
 * the placeholder page so every sidebar link works.
 */
export const roleArea = (role: RoleKey, pages: RouteObject[]): RouteObject => {
  const builtPaths = pages
    .map((page) => page.path)
    .filter((path): path is string => Boolean(path));
  const items: NavItems = getSectionsForRole(role).flatMap(
    (section) => section.items,
  );
  return {
    element: createElement(RoleGate, { roles: [role] }),
    children: [...pages, ...toModuleRoutes(items, builtPaths)],
  };
};
