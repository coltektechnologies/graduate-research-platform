export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export interface RequestConfig {
  method?: HttpMethod;
  params?: QueryParams;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  timeoutMs?: number;
}

/** Normalised request passed through the middleware chain. */
export interface ApiRequest {
  url: string;
  init: RequestInit & { headers: Headers };
}

export interface ApiErrorPayload {
  status: number;
  code: string;
  message: string;
  details?: unknown;
  /** Backend request id. Quote it when reporting a problem. */
  requestId?: string;
  /** The backend's own message, exactly as sent. */
  serverMessage?: string;
}

export class ApiError extends Error implements ApiErrorPayload {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;
  readonly requestId?: string;
  readonly serverMessage?: string;

  constructor({ status, code, message, details, requestId, serverMessage }: ApiErrorPayload) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
    this.serverMessage = serverMessage;
  }
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface Middleware {
  /** Runs before every request; may return a modified request. */
  onRequest?: (request: ApiRequest) => ApiRequest | Promise<ApiRequest>;
  /** Runs after every response (including errors) before parsing. */
  onResponse?: (response: Response, request: ApiRequest) => Response | Promise<Response>;
}
