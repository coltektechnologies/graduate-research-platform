import { pageLimit } from './pageLimit';
import { APP_CONFIG } from '@/shared/config/app';
import { messageForCode } from './errors';
import { ApiError, type HttpMethod, type QueryParams } from './types';

/**
 * Request helper for the Gale backend (see /api/docs).
 *
 * - Sends the HttpOnly session cookie with every request (credentials: 'include').
 * - Adds X-CSRF-Token on writes, copied from the readable CSRF cookie.
 * - Adds X-Institution-Id and Idempotency-Key when the operation asks for them.
 * - Unwraps { success, data, meta } and throws ApiError for { success: false, error }.
 */

/** Response metadata. Every response carries requestId. */
export interface GaleMeta {
  requestId?: string;
  [key: string]: unknown;
}

export interface GaleRequestOptions {
  method?: HttpMethod;
  query?: QueryParams;
  body?: unknown;
  /** Send for operations whose Swagger entry lists the X-Institution-Id header. */
  institutionId?: string | null;
  /** Send for operations whose Swagger entry lists the Idempotency-Key header. */
  idempotent?: boolean;
  signal?: AbortSignal;
  /** Reuse this key only when retrying the exact same operation. */
  idempotencyKey?: string;
}

type Envelope<T> =
  | { success: true; data: T; meta?: GaleMeta }
  | { success: false; error: { code: string; message?: string; details?: unknown; requestId?: string } };

const WRITE_METHODS: readonly HttpMethod[] = ['POST', 'PUT', 'PATCH', 'DELETE'];

const EXPIRED_CODES = new Set(['AUTHENTICATION_REQUIRED', 'SESSION_EXPIRED']);

let onAuthExpired: (() => void) | null = null;

/**
 * Called when a request outside /auth reports that the session has ended,
 * so the app can return to sign-in. The session provider registers it.
 */
export const setAuthExpiredHandler = (handler: (() => void) | null): void => {
  onAuthExpired = handler;
};

/**
 * The backend issues a readable CSRF cookie next to the HttpOnly session cookie.
 * Its exact name is not documented, so take every cookie whose name mentions csrf.
 * A browser can hold a stale one beside the current one (for example after the
 * session was ended elsewhere), so all values are returned, newest name order kept.
 */
const readCsrfTokens = (): string[] => {
  if (typeof document === 'undefined') return [];
  const values = document.cookie
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part.split('=')[0]?.toLowerCase().includes('csrf'))
    .map((part) => decodeURIComponent(part.slice(part.indexOf('=') + 1)))
    .filter(Boolean);
  return [...new Set(values)];
};

/** The backend refused the CSRF token itself (not the request origin). Nothing was saved. */
const isStaleCsrf = (status: number, error: { code?: string; message?: string } | undefined) =>
  status === 403 && error?.code === 'CSRF_VALIDATION_FAILED' && !/origin/i.test(error.message ?? '');

const buildUrl = (path: string, query?: QueryParams): string => {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  });
  const search = params.toString();
  return `${APP_CONFIG.apiBaseUrl}${path}${search ? `?${search}` : ''}`;
};

/** Calls the backend and returns both data and meta. */
export async function galeRequest<T>(
  path: string,
  { method = 'GET', query, body, institutionId, idempotent, signal, idempotencyKey }: GaleRequestOptions = {},
): Promise<{ data: T; meta: GaleMeta }> {
  const headers = new Headers({ Accept: 'application/json' });
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  if (institutionId) headers.set('X-Institution-Id', institutionId);
  if (idempotencyKey) {
    headers.set('Idempotency-Key', idempotencyKey);
  } else if (idempotent) {
    headers.set('Idempotency-Key', crypto.randomUUID());
  }

  const send = async (csrf: string | undefined): Promise<{ response: Response; json: Envelope<T> | null }> => {
    const attempt = new Headers(headers);
    if (csrf) attempt.set('X-CSRF-Token', csrf);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), APP_CONFIG.apiTimeoutMs);
    signal?.addEventListener('abort', () => controller.abort(), { once: true });
    let response: Response;
    try {
      response = await fetch(buildUrl(path, query), {
        method,
        headers: attempt,
        body: body === undefined ? undefined : JSON.stringify(body),
        credentials: 'include',
        signal: controller.signal,
      });
    } catch (cause) {
      if (signal?.aborted) throw cause;
      throw new ApiError({
        status: 0,
        code: controller.signal.aborted ? 'TIMEOUT' : 'NETWORK_ERROR',
        message: controller.signal.aborted ? 'The service took too long to respond. Try again.' : 'Could not reach the service. Check your connection.',
      });
    } finally {
      window.clearTimeout(timeout);
    }
    const json = response.status === 204 ? null : ((await response.json().catch(() => null)) as Envelope<T> | null);
    return { response, json };
  };

  // Writes carry the CSRF token. When the browser holds more than one, a refused
  // token is retried with the next: the backend rejects it before doing anything.
  const tokens = WRITE_METHODS.includes(method) ? readCsrfTokens() : [];
  let { response, json } = await send(tokens[0]);
  for (const token of tokens.slice(1)) {
    if (!isStaleCsrf(response.status, json?.success === false ? json.error : undefined)) break;
    ({ response, json } = await send(token));
  }

  if (response.status === 204) return { data: undefined as T, meta: {} };

  if (!response.ok || !json?.success) {
    const error = json?.success === false ? json.error : undefined;
    if (response.status === 401 && !path.startsWith('/auth/') && EXPIRED_CODES.has(error?.code ?? '')) onAuthExpired?.();
    if (isStaleCsrf(response.status, error) && !path.startsWith('/auth/')) {
      // No token matches the session any more: the session ended elsewhere. Ask for a fresh sign-in.
      onAuthExpired?.();
      throw new ApiError({
        status: 401,
        code: 'SESSION_EXPIRED',
        message: 'Your sign-in is no longer valid. Sign in again, then repeat the change.',
        requestId: error?.requestId ?? response.headers.get('X-Request-Id') ?? undefined,
      });
    }
    const code = error?.code ?? 'UNKNOWN_ERROR';
    throw new ApiError({
      status: response.status,
      code,
      message: messageForCode(code, response.status, error?.message),
      serverMessage: error?.message,
      details: error?.details,
      requestId: error?.requestId ?? response.headers.get('X-Request-Id') ?? undefined,
    });
  }

  if (!json) throw new ApiError({ status: response.status, code: 'UNKNOWN_ERROR', message: 'The service returned an empty response.' });
  return { data: json.data, meta: json.meta ?? {} };
}

/** Calls the backend and returns only data. */
export async function gale<T>(path: string, options?: GaleRequestOptions): Promise<T> {
  return (await galeRequest<T>(path, options)).data;
}

/** One page of a cursor list, as every Gale list operation returns it. */
export interface GalePage<T> {
  items: T[];
  page?: { count?: number; hasNextPage: boolean; nextCursor: string | null };
  /** Some lists put the cursor at the top level instead of under `page`. */
  nextCursor?: string | null;
}

/**
 * Reads every page of a cursor list (100 rows a page unless `query.limit` says otherwise), up to `maxPages`.
 * Keep filters unchanged between pages, as the backend requires.
 */
export async function galeAll<T>(path: string, options: GaleRequestOptions = {}, maxPages = 20): Promise<T[]> {
  const items: T[] = [];
  let cursor: string | undefined;
  for (let index = 0; index < maxPages; index += 1) {
    const page = await gale<GalePage<T>>(path, { ...options, query: { limit: pageLimit(path), ...options.query, cursor } });
    items.push(...page.items);
    const next = page.page ? (page.page.hasNextPage ? page.page.nextCursor : null) : page.nextCursor;
    if (!next) break;
    cursor = next;
  }
  return items;
}
