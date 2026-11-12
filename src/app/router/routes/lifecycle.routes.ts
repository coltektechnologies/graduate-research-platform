import type { RouteObject } from 'react-router-dom';
import { navItemsForDomain } from '@/app/layouts/navigation';
import { toModuleRoutes } from './moduleRoutes';

/** Research lifecycle routes: students, research cases, supervision. */
export const lifecycleRoutes: RouteObject[] = [...toModuleRoutes(navItemsForDomain('lifecycle'))];
