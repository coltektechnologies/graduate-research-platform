export const ELLIPSIS = 'ellipsis' as const;
export type PageItem = number | typeof ELLIPSIS;

const range = (start: number, end: number): number[] =>
  Array.from({ length: Math.max(end - start + 1, 0) }, (_, index) => start + index);

/**
 * Build a compact page list: 1 … 4 5 [6] 7 8 … 20
 * `siblings` controls how many pages surround the current page.
 */
export const getPageItems = (current: number, total: number, siblings = 1): PageItem[] => {
  const visibleSlots = siblings * 2 + 5; // first, last, current, two ellipses
  if (total <= visibleSlots) return range(1, total);

  const left = Math.max(current - siblings, 1);
  const right = Math.min(current + siblings, total);
  const showLeftEllipsis = left > 2;
  const showRightEllipsis = right < total - 1;
  const edgeCount = 3 + siblings * 2;

  if (!showLeftEllipsis && showRightEllipsis) return [...range(1, edgeCount), ELLIPSIS, total];
  if (showLeftEllipsis && !showRightEllipsis) return [1, ELLIPSIS, ...range(total - edgeCount + 1, total)];
  return [1, ELLIPSIS, ...range(left, right), ELLIPSIS, total];
};
