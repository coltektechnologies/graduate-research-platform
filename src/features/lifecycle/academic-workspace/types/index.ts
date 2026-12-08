import type {
  Attention,
  CorrectionCycle,
  DepartmentClearance,
  ResearchCase,
  Review,
  SupervisorRole,
  ThesisVersion,
  TitleEntry,
} from '@/shared/types/lifecycle';

/** Every internal academic destination. Built by the app from its route paths. */
export interface AcademicLinks {
  dashboard: string;
  students: string;
  student: (studentId: string) => string;
  case: (studentId: string, caseId: string) => string;
  titleReview: (studentId: string, caseId: string) => string;
  externalContext: (studentId: string, caseId: string) => string;
  clearance: (studentId: string, caseId: string) => string;
  reviews: string;
  review: (reviewId: string) => string;
  correction: (cycleId: string) => string;
  repository: string;
}

export interface LinksProps {
  links: AcademicLinks;
}

/** How the signed-in academic relates to a case. */
export type AcademicRole = SupervisorRole | 'hod';

export type WorkKind = 'thesis' | 'title' | 'correction' | 'clearance';

/** One piece of work waiting for the signed-in academic. */
export interface WorkItem {
  id: string;
  kind: WorkKind;
  /** Review, cycle or clearance id the item opens. */
  targetId: string;
  caseId: string;
  studentId: string;
  studentName: string;
  programme: string;
  /** e.g. "Final Thesis v3" or "Correction cycle 1". */
  label: string;
  dueAt: string | null;
  attention: Attention;
}

export interface AcademicCaseRow {
  researchCase: ResearchCase;
  role: AcademicRole;
  currentVersion: ThesisVersion | null;
  /** Most urgent attention across the caller's work on this case. */
  attention: Attention;
  /** Earliest deadline of the caller's work on this case. */
  dueAt: string | null;
  work: WorkItem[];
}

export interface AcademicCaseDetail extends AcademicCaseRow {
  reviews: Review[];
  cycles: CorrectionCycle[];
  clearances: DepartmentClearance[];
}

export interface AcademicDashboard {
  scope: 'supervision' | 'department';
  institution: string;
  department: string | null;
  caseCount: number;
  casesNeedingAttention: number;
  pendingReviews: number;
  reviewsDueSoon: number;
  corrections: number;
  correctionsAwaitingVerification: number;
  pendingClearances: number;
  clearedRecently: number;
  work: WorkItem[];
  activity: { id: string; at: string; text: string; caseId: string; studentName: string }[];
}

export interface ThesisReviewContext {
  review: Review;
  researchCase: ResearchCase;
  version: ThesisVersion;
  role: AcademicRole;
  /** Every committee decision on the same version, including the caller's. */
  committee: Review[];
  previous: { version: ThesisVersion; reviews: Review[] } | null;
}

export interface TitleReviewContext {
  researchCase: ResearchCase;
  entry: TitleEntry;
  /** The caller's pending title review, or null when they cannot decide. */
  review: Review | null;
}

export interface CorrectionContext {
  cycle: CorrectionCycle;
  researchCase: ResearchCase;
  sourceVersion: ThesisVersion | null;
  correctedVersion: ThesisVersion | null;
  canVerify: boolean;
}

export interface ClearanceContext {
  researchCase: ResearchCase;
  clearance: DepartmentClearance | null;
  history: DepartmentClearance[];
  version: ThesisVersion | null;
  committee: Review[];
  canDecide: boolean;
}
