import type { RouteObject } from 'react-router-dom';
import { roleArea } from './helpers';

/** Operations Viewer workspace (read only). */
const pages: RouteObject[] = [];

export const operationsRoutes: RouteObject = roleArea('OPERATIONS_VIEWER', pages);
