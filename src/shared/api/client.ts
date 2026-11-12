import { APP_CONFIG } from '@/shared/config/app';
import { DEFAULT_MIDDLEWARE } from './middleware';
import { ApiError, type ApiRequest, type Middleware, type QueryParams, type RequestConfig } from './types';

const buildUrl = (baseUrl: string, path: string, params?: QueryParams): string => {
  const url = `${baseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
  if (!params) return url;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) search.append(key, String(value));
  }
  const query = search.toString();
  return query ? `${url}?${query}` : url;
};

const parseError = async (response: Response): Promise<ApiError> => {
  const payload = (await response.json().catch(() => null)) as Partial<ApiError> | null;
  return new ApiError({
    status: response.status,
    code: payload?.code ?? `HTTP_${response.status}`,
    message: payload?.message ?? response.statusText ?? 'Request failed',
    details: payload?.details,
  });
};

export interface ApiClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  middleware?: Middleware[];
}

/** Minimal fetch-based HTTP client with a middleware chain and timeouts. */
export function createApiClient({
  baseUrl = APP_CONFIG.apiBaseUrl,
  timeoutMs = APP_CONFIG.apiTimeoutMs,
  middleware = DEFAULT_MIDDLEWARE,
}: ApiClientOptions = {}) {
  async function request<T>(path: string, config: RequestConfig = {}): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.timeoutMs ?? timeoutMs);
    config.signal?.addEventListener('abort', () => controller.abort(), { once: true });

    let apiRequest: ApiRequest = {
      url: buildUrl(baseUrl, path, config.params),
      init: {
        method: config.method ?? 'GET',
        headers: new Headers(config.headers),
        signal: controller.signal,
        body:
          config.body === undefined
            ? undefined
            : config.body instanceof FormData
              ? config.body
              : JSON.stringify(config.body),
      },
    };

    try {
      for (const step of middleware) {
        if (step.onRequest) apiRequest = await step.onRequest(apiRequest);
      }

      let response = await fetch(apiRequest.url, apiRequest.init);

      for (const step of middleware) {
        if (step.onResponse) response = await step.onResponse(response, apiRequest);
      }

      if (!response.ok) throw await parseError(response);
      if (response.status === 204) return undefined as T;
      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      const aborted = error instanceof DOMException && error.name === 'AbortError';
      throw new ApiError({
        status: 0,
        code: aborted ? 'TIMEOUT' : 'NETWORK_ERROR',
        message: aborted ? 'The request timed out.' : 'Unable to reach the server.',
        details: error,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    request,
    get: <T>(path: string, config?: Omit<RequestConfig, 'method' | 'body'>) => request<T>(path, { ...config, method: 'GET' }),
    post: <T>(path: string, body?: unknown, config?: RequestConfig) => request<T>(path, { ...config, method: 'POST', body }),
    put: <T>(path: string, body?: unknown, config?: RequestConfig) => request<T>(path, { ...config, method: 'PUT', body }),
    patch: <T>(path: string, body?: unknown, config?: RequestConfig) => request<T>(path, { ...config, method: 'PATCH', body }),
    delete: <T>(path: string, config?: RequestConfig) => request<T>(path, { ...config, method: 'DELETE' }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;

/** Shared client instance used by feature services. */
export const apiClient = createApiClient();
