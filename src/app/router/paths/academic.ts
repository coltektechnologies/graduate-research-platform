import { APP } from './base';

const ACADEMIC = `${APP}/academic`;

/**
 * Internal academic workspace for supervisors and heads of department (Figma 07). Owner: Developer B.
 * Every address in this workspace. Use with buildPath() for the :param parts.
 */
export const ACADEMIC_PATHS = {
  dashboard: ACADEMIC,
  students: `${ACADEMIC}/students`,
  student: `${ACADEMIC}/students/:studentId`,
  researchCase: `${ACADEMIC}/students/:studentId/cases/:caseId`,
  titleReview: `${ACADEMIC}/students/:studentId/cases/:caseId/title`,
  externalContext: `${ACADEMIC}/students/:studentId/cases/:caseId/external-report`,
  reviews: `${ACADEMIC}/reviews`,
  review: `${ACADEMIC}/reviews/:reviewId`,
  correction: `${ACADEMIC}/reviews/corrections/:cycleId`,
  postDefenseVerifications: `${ACADEMIC}/reviews/post-defense`,
  postDefenseVerification: `${ACADEMIC}/reviews/post-defense/:assignmentId`,
  clearance: `${ACADEMIC}/students/:studentId/cases/:caseId/clearance`,
  nominateExaminers: `${ACADEMIC}/students/:studentId/cases/:caseId/examiners`,
  repository: `${ACADEMIC}/repository`,
  record: `${ACADEMIC}/repository/:recordId`,
} as const;
