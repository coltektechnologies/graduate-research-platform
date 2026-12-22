import { createElement } from 'react';
import type { RouteObject } from 'react-router-dom';
import { BackendErrors } from './BackendErrors';

/** Wraps a workspace's routes so backend errors from actions are shown to the user. */
export const withBackendErrors = (area: RouteObject): RouteObject => ({ element: createElement(BackendErrors), children: [area] });
