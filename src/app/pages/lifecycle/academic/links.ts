import { buildPath, PATHS } from '@/app/router/paths';
import type { AcademicLinks } from '@/features/lifecycle/academic-workspace';
import type { RepositoryLinks } from '@/features/lifecycle/repository';

const P = PATHS.academic;

/** Every internal academic destination, built from the route paths. */
export const ACADEMIC_LINKS: AcademicLinks = {
  dashboard: P.dashboard,
  students: P.students,
  student: (studentId) => buildPath(P.student, { studentId }),
  case: (studentId, caseId) => buildPath(P.researchCase, { studentId, caseId }),
  titleReview: (studentId, caseId) => buildPath(P.titleReview, { studentId, caseId }),
  externalContext: (studentId, caseId) => buildPath(P.externalContext, { studentId, caseId }),
  clearance: (studentId, caseId) => buildPath(P.clearance, { studentId, caseId }),
  reviews: P.reviews,
  review: (reviewId) => buildPath(P.review, { reviewId }),
  correction: (cycleId) => buildPath(P.correction, { cycleId }),
  repository: P.repository,
};

export const ACADEMIC_REPOSITORY_LINKS: RepositoryLinks = {
  search: P.repository,
  record: (recordId) => buildPath(P.record, { recordId }),
};
