import { useState } from 'react';
import { isConflictError } from '@/features/platform/platform-admin/api/security';
import type { ConflictState } from './ConflictDialog';

/** Tracks a save that failed because the record changed elsewhere. */
export function useConflict() {
  const [conflict, setConflict] = useState<ConflictState | null>(null);

  /** Returns true when the error was a conflict and the dialog should show. */
  const capture = (error: unknown): boolean => {
    if (!isConflictError(error)) return false;
    setConflict({ loaded: error.loadedVersion, latest: error.latestVersion });
    return true;
  };

  return { conflict, capture, clear: () => setConflict(null) };
}
