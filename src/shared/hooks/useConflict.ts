import { useState } from 'react';
import { isVersionConflict } from '@/shared/utils/conflict';

export interface ConflictState {
  loaded: number;
  latest: number;
}

/** Tracks a save that failed because the record changed elsewhere. */
export function useConflict() {
  const [conflict, setConflict] = useState<ConflictState | null>(null);

  /** Returns true when the error was a conflict and the dialog should show. */
  const capture = (error: unknown): boolean => {
    if (!isVersionConflict(error)) return false;
    setConflict({ loaded: error.loadedVersion, latest: error.latestVersion });
    return true;
  };

  return { conflict, capture, clear: () => setConflict(null) };
}
