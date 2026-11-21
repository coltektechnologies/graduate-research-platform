import { MOCK_CONFIG, type MockPreviewState } from './config';

export class MockRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MockRequestError';
  }
}

const PREVIEW_STATES: readonly MockPreviewState[] = ['loading', 'error', 'empty'];

/** View state forced through the URL, if any. */
export const getPreviewState = (): MockPreviewState | null => {
  if (typeof window === 'undefined') return null;
  const value = new URLSearchParams(window.location.search).get(MOCK_CONFIG.previewParam);
  return PREVIEW_STATES.includes(value as MockPreviewState) ? (value as MockPreviewState) : null;
};

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export interface MockQueryOptions<T> {
  /** Value returned when ?preview=empty is set. */
  empty?: () => T;
}

/** Simulates a read request against the mock data. */
export async function mockQuery<T>(resolve: () => T, options: MockQueryOptions<T> = {}): Promise<T> {
  const preview = getPreviewState();
  if (preview === 'loading') return new Promise<T>(() => undefined);
  await wait(MOCK_CONFIG.latencyMs);
  if (preview === 'error') throw new MockRequestError('The service did not respond. Try again.');
  if (preview === 'empty' && options.empty) return options.empty();
  return resolve();
}

/** Simulates a write request against the mock data. */
export async function mockMutation<T>(apply: () => T): Promise<T> {
  await wait(MOCK_CONFIG.mutationLatencyMs);
  return apply();
}
