/** Error raised when a save is based on an older version of a record. */
export interface VersionConflict {
  loadedVersion: number;
  latestVersion: number;
}

/** True for errors that carry loaded and latest record versions. */
export const isVersionConflict = (error: unknown): error is VersionConflict =>
  typeof error === 'object' &&
  error !== null &&
  typeof (error as Partial<VersionConflict>).loadedVersion === 'number' &&
  typeof (error as Partial<VersionConflict>).latestVersion === 'number';
