import { MOCK_CONFIG, type MockPreviewState } from './config';

export class MockRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MockRequestError';
  }
}

/** Thrown when a save is based on an older version of the record. */
export class MockConflictError extends Error {
  readonly loadedVersion: number;
  readonly latestVersion: number;

  constructor(loadedVersion: number, latestVersion: number) {
    super('The record changed after it was loaded.');
    this.name = 'MockConflictError';
    this.loadedVersion = loadedVersion;
    this.latestVersion = latestVersion;
  }
}

const PREVIEW_STATES: readonly MockPreviewState[] = ['loading', 'error', 'empty', 'conflict'];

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

/** The conflict preview fires once per page load, so "Reapply & retry" can succeed. */
let conflictPreviewUsed = false;

export interface MockMutationOptions {
  /** Version the screen loaded. Checked against the stored version. */
  expectedVersion?: number;
  /** Current stored version of the record. */
  currentVersion?: () => number;
}

/** Simulates a write request against the mock data. */
export async function mockMutation<T>(apply: () => T, options: MockMutationOptions = {}): Promise<T> {
  await wait(MOCK_CONFIG.mutationLatencyMs);
  if (options.expectedVersion !== undefined && options.currentVersion) {
    const latest = options.currentVersion();
    if (getPreviewState() === 'conflict' && !conflictPreviewUsed) {
      conflictPreviewUsed = true;
      throw new MockConflictError(options.expectedVersion, latest + 1);
    }
    if (latest !== options.expectedVersion) throw new MockConflictError(options.expectedVersion, latest);
  }
  return apply();
}

export const isConflictError = (error: unknown): error is MockConflictError => error instanceof MockConflictError;
