import { ApiError } from './types';
import { ENDPOINTS } from './endpoints';
import { gale } from './gale';

/*
 * Report access is granted per organizational scope. A Report Exporter or Graduate
 * School Management role limited to one school cannot read institution-wide reports
 * (403), but can read that school's. The backend counts research data for the exact
 * scope asked for, so callers try the institution first and then the person's own
 * report scopes, which come from their membership's role assignments.
 */

export type ReportScope = { kind: 'institution' } | { kind: 'school' | 'department' | 'programme'; id: string };

const REPORT_ROLES = ['report_exporter', 'graduate_school_management', 'graduate_school_admin', 'academic_coordinator', 'institution_admin'];

const cache = new Map<string, Promise<ReportScope[]>>();

async function ownReportScopes(institutionId: string): Promise<ReportScope[]> {
  const contexts = await gale<{ contexts: { institutionId: string; membershipId: string }[] }>(ENDPOINTS.platform.account.contexts, { query: { limit: 100 } });
  const membershipId = contexts.contexts.find((item) => item.institutionId === institutionId)?.membershipId;
  if (!membershipId) return [];
  const member = await gale<{ roles: { role: string; scope: { kind: ReportScope['kind']; id?: string }; revokedAt: string | null }[] }>(
    ENDPOINTS.platform.institutionAdmin.user(membershipId),
    { institutionId },
  );
  const seen = new Set<string>();
  const scopes: ReportScope[] = [];
  for (const grant of member.roles) {
    if (grant.revokedAt || !REPORT_ROLES.includes(grant.role) || grant.scope.kind === 'institution' || !grant.scope.id) continue;
    const key = `${grant.scope.kind}:${grant.scope.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    scopes.push({ kind: grant.scope.kind, id: grant.scope.id });
  }
  return scopes;
}

/** The person's own non-institution report scopes; empty when they cannot be read. */
export function reportScopes(institutionId: string): Promise<ReportScope[]> {
  let hit = cache.get(institutionId);
  if (!hit) {
    hit = ownReportScopes(institutionId).catch(() => []);
    cache.set(institutionId, hit);
  }
  return hit;
}

export const reportScopeQuery = (scope: ReportScope) => ({ scopeKind: scope.kind, scopeId: scope.kind === 'institution' ? undefined : scope.id });

/**
 * Runs a report read institution-wide; when that is refused, retries at each of
 * the person's own report scopes and returns the first that answers.
 */
export async function withReportScope<T>(institutionId: string, read: (scope: ReportScope) => Promise<T>): Promise<{ scope: ReportScope; result: T }> {
  try {
    return { scope: { kind: 'institution' }, result: await read({ kind: 'institution' }) };
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 403) throw error;
    for (const scope of await reportScopes(institutionId)) {
      try {
        return { scope, result: await read(scope) };
      } catch (inner) {
        if (!(inner instanceof ApiError) || inner.status !== 403) throw inner;
      }
    }
    throw error;
  }
}
