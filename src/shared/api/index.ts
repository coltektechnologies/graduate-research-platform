export { apiClient, createApiClient, type ApiClient, type ApiClientOptions } from './client';
export { ENDPOINTS } from './endpoints';
export { gale, galeAll, galeRequest, setAuthExpiredHandler, type GaleMeta, type GalePage, type GaleRequestOptions } from './gale';
export { errorMessage, messageForCode } from './errors';
export { uploadFile, UploadError, type UploadOptions } from './upload';
export { clearInstitutionId, getInstitutionId, resolveInstitutionId, setInstitutionId } from './institutionContext';
export { authMiddleware, DEFAULT_MIDDLEWARE, jsonMiddleware, loggerMiddleware } from './middleware';
export {
  ApiError,
  type ApiErrorPayload,
  type ApiRequest,
  type HttpMethod,
  type Middleware,
  type PaginatedResponse,
  type QueryParams,
  type RequestConfig,
} from './types';
