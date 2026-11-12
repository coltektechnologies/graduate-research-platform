import type { RouteObject } from 'react-router-dom';
import { navItemsForDomain } from '@/app/layouts/navigation';
import { toModuleRoutes } from './moduleRoutes';

/** Examination routes: reviews, external examiners, defenses, repository. */
export const examinationRoutes: RouteObject[] = [...toModuleRoutes(navItemsForDomain('examination'))];
