import { dataChanges } from './emitter';

export interface Identified {
  id: string;
}

export interface Table<T extends Identified> {
  list: () => T[];
  find: (id: string) => T | undefined;
  get: (id: string) => T;
  insert: (record: T) => T;
  update: (id: string, patch: Partial<T> | ((record: T) => Partial<T>)) => T;
  remove: (id: string) => void;
  reset: () => void;
}

const clone = <T>(value: T): T => structuredClone(value);

/**
 * In-memory collection. Every write notifies subscribers so open screens
 * refetch and show the new state.
 */
export const createTable = <T extends Identified>(name: string, seed: T[]): Table<T> => {
  let rows = clone(seed);

  const get = (id: string): T => {
    const row = rows.find((item) => item.id === id);
    if (!row) throw new Error(`${name} "${id}" was not found.`);
    return row;
  };

  return {
    list: () => clone(rows),
    find: (id) => {
      const row = rows.find((item) => item.id === id);
      return row ? clone(row) : undefined;
    },
    get: (id) => clone(get(id)),
    insert: (record) => {
      rows = [clone(record), ...rows];
      dataChanges.notify();
      return clone(record);
    },
    update: (id, patch) => {
      const current = get(id);
      const changes = typeof patch === 'function' ? patch(clone(current)) : patch;
      const next = { ...current, ...changes };
      rows = rows.map((item) => (item.id === id ? next : item));
      dataChanges.notify();
      return clone(next);
    },
    remove: (id) => {
      rows = rows.filter((item) => item.id !== id);
      dataChanges.notify();
    },
    reset: () => {
      rows = clone(seed);
      dataChanges.notify();
    },
  };
};

/** Short unique id with a readable prefix, e.g. "inst_k3f9a2". */
export const createId = (prefix: string): string => `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
