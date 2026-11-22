import { APP } from './base';

const STUDENT = `${APP}/student`;

/**
 * Student workspace (Figma 06). Owner: Developer B.
 * Every address in this workspace. Use with buildPath() for the :param parts.
 */
export const STUDENT_PATHS = {
  dashboard: STUDENT,
  researchCases: `${STUDENT}/cases`,
  researchCase: `${STUDENT}/cases/:caseId`,
  newSubmission: `${STUDENT}/cases/:caseId/submissions/new`,
  submission: `${STUDENT}/cases/:caseId/submissions/:submissionId`,
  versions: `${STUDENT}/cases/:caseId/versions`,
  intentToSubmit: `${STUDENT}/cases/:caseId/intent`,
  corrections: `${STUDENT}/cases/:caseId/corrections`,
  reviews: `${STUDENT}/reviews`,
  review: `${STUDENT}/reviews/:reviewId`,
  repository: `${STUDENT}/repository`,
  deposit: `${STUDENT}/repository/deposit`,
  record: `${STUDENT}/repository/:recordId`,
} as const;
