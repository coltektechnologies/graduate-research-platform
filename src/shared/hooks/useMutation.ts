import { useCallback, useState } from 'react';

export interface MutationResult<A extends unknown[], R> {
  mutate: (...args: A) => Promise<R>;
  pending: boolean;
  error: Error | null;
  reset: () => void;
}

/** Runs a write request and tracks its pending and error state. */
export function useMutation<A extends unknown[], R>(action: (...args: A) => Promise<R>): MutationResult<A, R> {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = useCallback(
    async (...args: A) => {
      setPending(true);
      setError(null);
      try {
        return await action(...args);
      } catch (caught) {
        const next = caught instanceof Error ? caught : new Error(String(caught));
        setError(next);
        throw next;
      } finally {
        setPending(false);
      }
    },
    [action],
  );

  const reset = useCallback(() => setError(null), []);

  return { mutate, pending, error, reset };
}
