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

/** Raised when the backend reports CONCURRENT_MODIFICATION for a save based on an older version. */
export class VersionConflictError extends Error implements VersionConflict {
  readonly loadedVersion: number;
  readonly latestVersion: number;

  constructor(loadedVersion: number, latestVersion: number) {
    super('The record changed after it was loaded.');
    this.name = 'VersionConflictError';
    this.loadedVersion = loadedVersion;
    this.latestVersion = latestVersion;
  }
}
