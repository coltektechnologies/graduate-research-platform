import type { CaseStage, CaseStatus, CorrectionCycle, DepartmentClearance, ResearchCase, Review, ThesisVersion } from '@/shared/types/lifecycle';

/** Fields returned by the visible research-case list and used by student case cards. */
export interface StudentCaseListItem {
  id: string;
  title: string;
  programme: string;
  academicYear: string;
  status: CaseStatus;
  stage: CaseStage;
  actionOwner: string;
  nextAction: string;
  completedAt: string | null;
}

/** Every student workspace destination. Built by the app from its route paths. */
export interface StudentLinks {
  dashboard: string;
  cases: string;
  case: (caseId: string) => string;
  title: (caseId: string) => string;
  draft: (caseId: string) => string;
  submissions: (caseId: string) => string;
  newSubmission: (caseId: string) => string;
  submission: (caseId: string, submissionId: string) => string;
  corrections: (caseId: string) => string;
  defense: (caseId: string) => string;
  reviews: string;
  review: (reviewId: string) => string;
  record: (recordId: string) => string;
  supportRequest: string;
}

export interface LinksProps {
  links: StudentLinks;
}

export interface CaseScreenProps extends LinksProps {
  caseId: string;
}

/** A research case as the student sees it. Internal-only activity and pending comments are removed. */
export interface StudentCaseDetail {
  researchCase: ResearchCase;
  reviews: Review[];
  cycles: CorrectionCycle[];
  clearance: DepartmentClearance | null;
  /** Repository record id for a completed case, when published. */
  repositoryRecordId: string | null;
  /** Why a formal submission is blocked right now, or null. */
  submissionBlocker: string | null;
}

export interface StudentReviewRow {
  review: Review;
  caseId: string;
  version: ThesisVersion;
}

export interface StudentReviewDetail extends StudentReviewRow {
  researchCase: ResearchCase;
  cycle: CorrectionCycle | null;
}
