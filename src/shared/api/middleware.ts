import { APP_CONFIG } from '@/shared/config/app';
import type { Middleware } from './types';

const readToken = (): string | null => {
  try {
    return localStorage.getItem(APP_CONFIG.storageKeys.authToken);
  } catch {
    return null;
  }
};

/** Attaches the bearer token when one exists. */
export const authMiddleware: Middleware = {
  onRequest: (request) => {
    const token = readToken();
    if (token) request.init.headers.set('Authorization', `Bearer ${token}`);
    return request;
  },
};

/** Default JSON headers. */
export const jsonMiddleware: Middleware = {
  onRequest: (request) => {
    request.init.headers.set('Accept', 'application/json');
    if (request.init.body && !(request.init.body instanceof FormData)) {
      request.init.headers.set('Content-Type', 'application/json');
    }
    return request;
  },
};

/** Development-only request logging. */
export const loggerMiddleware: Middleware = {
  onResponse: (response, request) => {
    if (import.meta.env.DEV) {
      console.debug(`[api] ${request.init.method ?? 'GET'} ${request.url} → ${response.status}`);
    }
    return response;
  },
};

export const DEFAULT_MIDDLEWARE: Middleware[] = [jsonMiddleware, authMiddleware, loggerMiddleware];
