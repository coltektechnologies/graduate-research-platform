import { useSyncExternalStore } from 'react';
import { BREAKPOINTS, type Breakpoint } from '@/shared/config/app';

/** Subscribe to a CSS media query. SSR-safe (returns false on the server). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** True when the viewport is at least the given layout checkpoint. */
export const useBreakpoint = (breakpoint: Breakpoint): boolean =>
  useMediaQuery(`(min-width: ${BREAKPOINTS[breakpoint]}px)`);
