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

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const formatDate = (value: Date | string | number): string => dateFormatter.format(new Date(value));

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

/** Join non-empty values with the design's middle-dot separator. */
export const joinMeta = (...parts: (string | number | null | undefined | false)[]): string =>
  parts.filter((part) => part !== null && part !== undefined && part !== false && part !== '').join(' · ');
