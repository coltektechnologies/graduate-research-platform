import type { paths } from './schema';

/*
 * Types read straight from the backend OpenAPI contract (docs/api/openapi.json).
 * Regenerate with `npm run api:pull` when the backend publishes changes.
 *
 *   type Contexts = ApiData<'/api/v1/me/contexts', 'get'>;
 *   type LoginBody = ApiBody<'/api/v1/auth/login', 'post'>;
 */

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';

type Operation<P extends keyof paths, M extends Method> = NonNullable<paths[P][M]>;

type SuccessResponse<O> = O extends { responses: infer R }
  ? R extends { 200: infer S }
    ? S
    : R extends { 201: infer S }
      ? S
      : R extends { 202: infer S }
        ? S
        : never
  : never;

type JsonContent<R> = R extends { content: { 'application/json': infer J } } ? J : never;

/** The `data` member of an operation's success envelope. */
export type ApiData<P extends keyof paths, M extends Method> =
  JsonContent<SuccessResponse<Operation<P, M>>> extends { data: infer D } ? D : never;

/** The JSON request body of an operation. */
export type ApiBody<P extends keyof paths, M extends Method> =
  Operation<P, M> extends { requestBody?: { content: { 'application/json': infer B } } } ? B : never;

/** The query parameters of an operation. */
export type ApiQuery<P extends keyof paths, M extends Method> =
  Operation<P, M> extends { parameters: { query?: infer Q } } ? NonNullable<Q> : never;

/** Every documented operation path. */
export type ApiPath = keyof paths;
