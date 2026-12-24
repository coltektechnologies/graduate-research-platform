export type Listener = () => void;

export interface Emitter {
  subscribe: (listener: Listener) => () => void;
  notify: () => void;
}

/** Minimal change emitter. */
export const createEmitter = (): Emitter => {
  const listeners = new Set<Listener>();
  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    notify: () => listeners.forEach((listener) => listener()),
  };
};

/** Fires after any write. Open screens refetch on it. */
export const dataChanges = createEmitter();
