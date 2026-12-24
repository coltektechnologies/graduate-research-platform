import { pageLimit } from '@/shared/api/pageLimit';
import { createEmitter } from "@/shared/utils/emitter";
import { VersionConflictError } from "@/shared/utils/conflict";
import { ApiError, gale, type GaleRequestOptions } from "@/shared/api";

/* Request helpers shared by the platform workspaces. */


/** Backend writes notify this so every open platform screen reloads. */
export const backendChanges = createEmitter();

/** Shown when the backend asks for a recent authenticator sign-in before a sensitive change. */
export const RECENT_VERIFICATION_MESSAGE =
  "For security, sign out and sign in again, then repeat this action.";

/** Calls the backend. A changed record becomes a VersionConflictError, so "reload and retry" handling works everywhere. */
export async function call<T>(
  path: string,
  options: GaleRequestOptions = {},
  expectedVersion?: number,
): Promise<T> {
  try {
    return await gale<T>(path, options);
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.code === "CONCURRENT_MODIFICATION" &&
      expectedVersion !== undefined
    ) {
      throw new VersionConflictError(expectedVersion, expectedVersion + 1);
    }
    if (
      error instanceof ApiError &&
      error.code === "RECENT_VERIFICATION_REQUIRED"
    ) {
      throw new ApiError({
        status: error.status,
        code: error.code,
        message: RECENT_VERIFICATION_MESSAGE,
        requestId: error.requestId,
      });
    }
    throw error;
  }
}

export interface Page<T> {
  items: T[];
  page?: { nextCursor: string | null; hasNextPage: boolean };
}

/** Reads every page of a cursor list, up to a safe limit. */
export async function readAll<T>(
  path: string,
  query: GaleRequestOptions["query"] = {},
  institutionId?: string,
): Promise<T[]> {
  const items: T[] = [];
  let cursor: string | undefined;
  for (let pageIndex = 0; pageIndex < 20; pageIndex += 1) {
    const page = await call<Page<T>>(path, {
      query: { ...query, limit: pageLimit(path), cursor },
      institutionId,
    });
    items.push(...page.items);
    if (!page.page?.hasNextPage || !page.page.nextCursor) break;
    cursor = page.page.nextCursor;
  }
  return items;
}

/** Resolves to null instead of failing, for optional extra details. */
export const optional = <T>(request: Promise<T>): Promise<T | null> =>
  request.catch(() => null);

/** "convert_pilot" → "Convert pilot". */
export const humanise = (value: string): string => {
  const text = value.replace(/[._-]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** The backend accepts single-line reasons. */
export const oneLine = (value: string, max = 400): string =>
  value.replace(/\s+/g, " ").trim().slice(0, max);
