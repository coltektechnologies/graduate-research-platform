import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { gale, setAuthExpiredHandler } from '../gale';
import { ApiError } from '../types';

const ok = () => new Response(JSON.stringify({ success: true, data: { saved: true }, meta: {} }), { status: 200 });
const csrfFailure = (message = 'Request authenticity could not be verified') =>
  new Response(JSON.stringify({ success: false, error: { code: 'CSRF_VALIDATION_FAILED', message, details: null, requestId: 'req-9' } }), { status: 403 });

const clearCookies = () => {
  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0]?.trim();
    if (name) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
};

const sentTokens = (fetchMock: ReturnType<typeof vi.fn>) =>
  fetchMock.mock.calls.map(([, init]) => new Headers((init as RequestInit).headers).get('X-CSRF-Token'));

beforeEach(() => clearCookies());
afterEach(() => {
  vi.unstubAllGlobals();
  setAuthExpiredHandler(null);
});

describe('gale CSRF handling', () => {
  it('sends the CSRF cookie on writes only', async () => {
    document.cookie = 'gradflow_csrf=current; path=/';
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(ok()));
    vi.stubGlobal('fetch', fetchMock);
    await gale('/things');
    await gale('/things', { method: 'POST', body: {} });
    expect(sentTokens(fetchMock)).toEqual([null, 'current']);
  });

  it('retries a refused write with the other CSRF cookie', async () => {
    document.cookie = 'legacy_csrf=stale; path=/';
    document.cookie = 'gradflow_csrf=current; path=/';
    const fetchMock = vi.fn().mockResolvedValueOnce(csrfFailure()).mockResolvedValueOnce(ok());
    vi.stubGlobal('fetch', fetchMock);
    await expect(gale('/things', { method: 'POST', body: {} })).resolves.toEqual({ saved: true });
    expect(new Set(sentTokens(fetchMock))).toEqual(new Set(['stale', 'current']));
  });

  it('asks for a fresh sign-in when no CSRF cookie matches the session', async () => {
    document.cookie = 'gradflow_csrf=stale; path=/';
    const expired = vi.fn();
    setAuthExpiredHandler(expired);
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() => Promise.resolve(csrfFailure())));
    const error = await gale('/things', { method: 'POST', body: {} }).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('SESSION_EXPIRED');
    expect(expired).toHaveBeenCalledOnce();
  });

  it('does not treat a refused origin as an ended session', async () => {
    document.cookie = 'gradflow_csrf=current; path=/';
    const expired = vi.fn();
    setAuthExpiredHandler(expired);
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() => Promise.resolve(csrfFailure('Request origin is not allowed'))));
    const error = await gale('/things', { method: 'POST', body: {} }).catch((caught: unknown) => caught);
    expect((error as ApiError).code).toBe('CSRF_VALIDATION_FAILED');
    expect(expired).not.toHaveBeenCalled();
  });
});
