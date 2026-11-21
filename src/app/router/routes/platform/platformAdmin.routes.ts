import type { RouteObject } from 'react-router-dom';
import { roleArea } from './helpers';

/** Platform Admin workspace. */
const pages: RouteObject[] = [];

export const platformAdminRoutes: RouteObject = roleArea('PLATFORM_ADMIN', pages);
