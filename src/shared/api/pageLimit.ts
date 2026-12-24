/**
 * Largest page size each list endpoint accepts. Most take 100; the audit,
 * notification, report and support lists stop at 50 and reject anything
 * larger with 400 Request validation failed.
 */
const FIFTY = [/^\/audit(\/|$)/, /^\/notifications$/, /^\/reports\//, /^\/support-access\//, /^\/support\/tickets(\/|$)/];

export const pageLimit = (path: string): number => (FIFTY.some((pattern) => pattern.test(path.split('?')[0] ?? path)) ? 50 : 100);
