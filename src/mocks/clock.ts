/** Fixed "today" for sample data, so dates and countdowns stay consistent. */
export const MOCK_NOW = new Date('2026-11-10T10:30:00Z');

const DAY_MS = 86_400_000;

/** Timestamp for an action taken now: the mock date with the real time of day. */
export const nowIso = (): string => {
  const real = new Date();
  const stamp = new Date(MOCK_NOW);
  stamp.setUTCHours(real.getUTCHours(), real.getUTCMinutes(), real.getUTCSeconds(), 0);
  return stamp.toISOString();
};

/** ISO timestamp a number of days from the mock "today". */
export const daysFromNow = (days: number): string => new Date(MOCK_NOW.getTime() + days * DAY_MS).toISOString();

/** Whole days from the mock "today" to a date. Negative when the date has passed. */
export const daysUntil = (iso: string): number => Math.ceil((new Date(iso).getTime() - MOCK_NOW.getTime()) / DAY_MS);
