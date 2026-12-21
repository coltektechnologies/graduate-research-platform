import { APP_CONFIG } from '@/shared/config/app';
import { gale } from './gale';
import { ENDPOINTS } from './endpoints';

/**
 * The institution workspace for this browser tab, sent as X-Institution-Id.
 * The backend asks clients to keep this choice per tab, so it lives in sessionStorage.
 */

const KEY = APP_CONFIG.storageKeys.institutionId;

interface InstitutionContext {
  kind: 'institution';
  institutionId: string;
  displayName: string;
}

interface ContextsResponse {
  contexts: (InstitutionContext | { kind: string })[];
}

export const getInstitutionId = (): string | null => sessionStorage.getItem(KEY);
export const setInstitutionId = (id: string): void => sessionStorage.setItem(KEY, id);
export const clearInstitutionId = (): void => sessionStorage.removeItem(KEY);

const isInstitution = (context: { kind: string }): context is InstitutionContext => context.kind === 'institution';

/**
 * The selected institution, or the first eligible one from GET /me/contexts
 * when the tab has not chosen yet. Null when the actor has no institution workspace.
 */
export async function resolveInstitutionId(): Promise<string | null> {
  const stored = getInstitutionId();
  if (stored) return stored;
  const { contexts } = await gale<ContextsResponse>(ENDPOINTS.platform.account.contexts);
  const first = contexts.find(isInstitution);
  if (!first) return null;
  setInstitutionId(first.institutionId);
  return first.institutionId;
}
