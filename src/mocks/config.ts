/** Timing and preview settings for the mock data layer. */
export const MOCK_CONFIG = {
  /** Delay before a read resolves, so loading states are visible. */
  latencyMs: 450,
  /** Delay before a write resolves, so pending buttons are visible. */
  mutationLatencyMs: 650,
  /**
   * Add ?preview=loading | error | empty to any URL to force that view state
   * on every read on the page. Use ?preview=conflict to make saves report that
   * someone else changed the record.
   */
  previewParam: 'preview',
  /** Any password with at least this many characters signs in. */
  minPasswordLength: 8,
  /** Any six-digit code works except this one, which is always rejected. */
  rejectedCode: '000000',
  storageKeys: {
    session: 'rts.mock.session',
    data: 'rts.mock.data',
  },
} as const;

export type MockPreviewState = 'loading' | 'error' | 'empty' | 'conflict';
