import { buildPath, PATHS } from '@/app/router/paths';
import type { RepositoryLinks } from '@/features/lifecycle/repository';
import type { StudentLinks } from '@/features/lifecycle/students';

const P = PATHS.student;

/** Every student workspace destination, built from the route paths. */
export const STUDENT_LINKS: StudentLinks = {
  dashboard: P.dashboard,
  cases: P.researchCases,
  case: (caseId) => buildPath(P.researchCase, { caseId }),
  title: (caseId) => buildPath(P.title, { caseId }),
  draft: (caseId) => buildPath(P.workingDraft, { caseId }),
  submissions: (caseId) => buildPath(P.versions, { caseId }),
  newSubmission: (caseId) => buildPath(P.newSubmission, { caseId }),
  submission: (caseId, submissionId) => buildPath(P.submission, { caseId, submissionId }),
  corrections: (caseId) => buildPath(P.corrections, { caseId }),
  defense: (caseId) => buildPath(P.defense, { caseId }),
  reviews: P.reviews,
  review: (reviewId) => buildPath(P.review, { reviewId }),
  record: (recordId) => buildPath(P.record, { recordId }),
  supportRequest: PATHS.help.newRequest,
};

export const STUDENT_REPOSITORY_LINKS: RepositoryLinks = {
  search: P.repository,
  record: (recordId) => buildPath(P.record, { recordId }),
};
