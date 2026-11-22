import { APP } from './base';

const EXAMINER = `${APP}/examiner`;

/**
 * External examiner workspace (Figma 07). Owner: Developer C.
 * Every address in this workspace. Use with buildPath() for the :param parts.
 */
export const EXAMINER_PATHS = {
  dashboard: EXAMINER,
  assignments: `${EXAMINER}/assignments`,
  assignment: `${EXAMINER}/assignments/:assignmentId`,
  assessment: `${EXAMINER}/assignments/:assignmentId/assessment`,
  recommendation: `${EXAMINER}/assignments/:assignmentId/recommendation`,
  defense: `${EXAMINER}/assignments/:assignmentId/defense`,
} as const;
