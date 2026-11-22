/** Two-letter initials from a display name — "Frederick Owusu-Bonsu" → "FO". */
export const getInitials = (name: string, max = 2): string =>
  name
    .replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, max)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

const numberFormatter = new Intl.NumberFormat('en-GB');
export const formatNumber = (value: number): string => numberFormatter.format(value);

/** Time zone used for displayed dates and times. */
const DISPLAY_TIME_ZONE = 'Africa/Accra';
const TIME_ZONE_LABEL = 'GMT';

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: DISPLAY_TIME_ZONE });
export const formatDate = (value: Date | string | number): string => dateFormatter.format(new Date(value));

const shortDateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: DISPLAY_TIME_ZONE });
/** Day and month only — "15 Oct". */
export const formatShortDate = (value: Date | string | number): string => shortDateFormatter.format(new Date(value));

const timeFormatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: DISPLAY_TIME_ZONE });
/** 24-hour time — "10:42". */
export const formatTime = (value: Date | string | number): string => timeFormatter.format(new Date(value));

/** Date and time with the zone — "9 Nov 2026 · 10:42 GMT". */
export const formatDateTime = (value: Date | string | number): string =>
  `${formatDate(value)} · ${formatTime(value)} ${TIME_ZONE_LABEL}`;

/** Date range — "15 Oct → 13 Nov 2026". */
export const formatDateRange = (start: Date | string | number, end: Date | string | number): string =>
  `${formatShortDate(start)} → ${formatDate(end)}`;

/** Date input value (yyyy-mm-dd) from an ISO date. */
export const toDateInputValue = (value: Date | string | number): string => new Date(value).toISOString().slice(0, 10);

/** Human-readable file size — 5_800_000 → "5.8 MB". */
export const formatFileSize = (bytes: number): string => {
  const units = ['B', 'KB', 'MB', 'GB'] as const;
  let size = bytes;
  let unit = 0;
  while (size >= 1000 && unit < units.length - 1) {
    size /= 1000;
    unit += 1;
  }
  return `${size.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
};

/** Join non-empty values with a middle dot. */
export const joinMeta = (...parts: (string | number | null | undefined | false)[]): string =>
  parts.filter((part) => part !== null && part !== undefined && part !== false && part !== '').join(' · ');

/** "10:42" for today, the yesterday label, or "7 Nov" for older dates. */
export const formatRelativeDay = (value: Date | string | number, now: Date, yesterdayLabel: string): string => {
  const date = new Date(value).getTime();
  const startOfToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (date >= startOfToday) return formatTime(value);
  if (date >= startOfToday - 86_400_000) return yesterdayLabel;
  return formatShortDate(value);
};
