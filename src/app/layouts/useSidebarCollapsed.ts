import { useCallback, useState } from 'react';
import { APP_CONFIG } from '@/shared/config/app';

const STORAGE_KEY = APP_CONFIG.storageKeys.sidebarCollapsed;

const readStored = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

/** Desktop sidebar collapsed state, remembered in this browser. */
export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(readStored);

  const toggle = useCallback(() => {
    setCollapsed((current) => {
      const next = !current;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        /* storage unavailable: keep the in-memory value */
      }
      return next;
    });
  }, []);

  return { collapsed, toggle };
}
