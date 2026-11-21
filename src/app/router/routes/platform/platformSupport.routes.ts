import type { RouteObject } from 'react-router-dom';
import { roleArea } from './helpers';

/** Platform Support workspace. */
const pages: RouteObject[] = [];

export const platformSupportRoutes: RouteObject = roleArea('PLATFORM_SUPPORT', pages);
