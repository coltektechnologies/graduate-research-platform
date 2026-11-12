import type { NavIconName } from '@/shared/components/icons';

/** Metadata attached to a route via `handle` — read with `useRouteMeta()`. */
export interface RouteMeta {
  title: string;
  description?: string;
  icon?: NavIconName;
  /** Which product domain the route belongs to. */
  domain?: 'platform' | 'lifecycle' | 'examination';
}

/** Declarative definition used to generate module routes. */
export interface ModuleRouteDefinition extends RouteMeta {
  path: string;
}
