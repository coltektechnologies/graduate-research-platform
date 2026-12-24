import { beforeEach, describe, expect, it, vi } from 'vitest';
import type * as api from '@/shared/api';
import { ApiError, ENDPOINTS, gale } from '@/shared/api';
import { loadSessionUser, NoWorkspaceError } from '../session';

vi.mock('@/shared/api', async (importOriginal) => {
  const actual = await importOriginal<typeof api>();
  return { ...actual, gale: vi.fn() };
});

const mockedGale = vi.mocked(gale);
const ACCOUNT = ENDPOINTS.platform.account;
const AUTH = ENDPOINTS.platform.auth;
const INSTITUTION = 'inst-1';

const signedOut = () => new ApiError({ status: 401, code: 'AUTHENTICATION_REQUIRED', message: 'Sign in.' });

const context = (roles: string[]) => ({
  kind: 'institution',
  institutionId: INSTITUTION,
  membershipId: 'm-1',
  displayName: 'UENR-DEV',
  roles: roles.map((key) => ({ key, label: key })),
  capabilities: [],
});

/** Answers each backend path the way the live API does for one account. */
function backend(routes: Record<string, unknown>) {
  mockedGale.mockImplementation((path: string) => {
    if (!(path in routes)) return Promise.resolve({ items: [] });
    const answer = routes[path];
    return answer instanceof Error ? Promise.reject(answer) : Promise.resolve(answer);
  });
}

const me = { actor: { id: 'u-1', email: 'officer@uenr-dev.example.org', accountType: 'ordinary' }, context: null };

beforeEach(() => {
  mockedGale.mockReset();
  sessionStorage.clear();
});

describe('loadSessionUser', () => {
  it('resolves to null when the backend session is gone', async () => {
    backend({ [AUTH.session]: signedOut() });
    await expect(loadSessionUser()).resolves.toBeNull();
  });

  it('rethrows other failures so the app can show an error', async () => {
    backend({ [AUTH.session]: new ApiError({ status: 503, code: 'SERVICE_UNAVAILABLE', message: 'Down.' }) });
    await expect(loadSessionUser()).rejects.toBeInstanceOf(ApiError);
  });

  it('restores an officer into the workspace their role opens', async () => {
    backend({
      [AUTH.session]: {},
      [ACCOUNT.me]: me,
      [ACCOUNT.contexts]: { contexts: [context(['graduate_school_staff'])], platformContext: null, page: { hasNextPage: false } },
      [ACCOUNT.profile]: { preferredName: null, official: { officialName: 'Graduate School Staff' } },
    });

    const user = await loadSessionUser();
    expect(user).toMatchObject({
      role: 'GRADUATE_SCHOOL_OFFICER',
      institutionId: INSTITUTION,
      name: 'Graduate School Staff',
      access: { roles: ['graduate_school_staff'] },
    });
    expect(sessionStorage.length).toBeGreaterThan(0);
  });

  it('keeps the tab on the workspace it chose before a reload', async () => {
    backend({
      [AUTH.session]: {},
      [ACCOUNT.me]: me,
      [ACCOUNT.contexts]: { contexts: [context(['institution_admin', 'graduate_school_admin'])], platformContext: null, page: { hasNextPage: false } },
    });

    const first = await loadSessionUser();
    expect(first?.role).toBe('INSTITUTION_ADMIN');

    const officer = first?.workspaces?.find((item) => item.role === 'GRADUATE_SCHOOL_OFFICER');
    const switched = await loadSessionUser(officer?.id);
    expect(switched?.role).toBe('GRADUATE_SCHOOL_OFFICER');

    const reloaded = await loadSessionUser();
    expect(reloaded?.role).toBe('GRADUATE_SCHOOL_OFFICER');
  });

  it('falls back to the email name when there is no profile', async () => {
    backend({
      [AUTH.session]: {},
      [ACCOUNT.me]: me,
      [ACCOUNT.contexts]: { contexts: [context(['repository_officer'])], platformContext: null, page: { hasNextPage: false } },
      [ACCOUNT.profile]: new ApiError({ status: 404, code: 'NOT_FOUND', message: 'None.' }),
    });
    await expect(loadSessionUser()).resolves.toMatchObject({ name: 'officer' });
  });

  it('signs out and reports it when the account has no workspace', async () => {
    backend({
      [AUTH.session]: {},
      [ACCOUNT.me]: me,
      [ACCOUNT.contexts]: { contexts: [], platformContext: null, page: { hasNextPage: false } },
    });
    await expect(loadSessionUser()).rejects.toBeInstanceOf(NoWorkspaceError);
    expect(mockedGale).toHaveBeenCalledWith(AUTH.signOut, expect.objectContaining({ method: 'POST' }));
  });
});
