import type { RouteObject } from 'react-router-dom';
import { roleArea } from './helpers';

/** Institution Admin workspace. */
const pages: RouteObject[] = [];

export const institutionAdminRoutes: RouteObject = roleArea('INSTITUTION_ADMIN', pages);
