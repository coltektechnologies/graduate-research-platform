export type Listener = () => void;

export interface Emitter {
  subscribe: (listener: Listener) => () => void;
  notify: () => void;
}

/** Minimal change emitter used by the mock stores. */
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

/** Fires whenever any mock record changes. Data hooks refetch on it. */
export const dataChanges = createEmitter();
