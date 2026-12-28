/**
 * Research lifecycle domain (Figma 06 Student, Figma 07 Academic workspace). Owner: Developer B.
 * Shared by the student workspace and the internal academic workspace so both read the same case.
 */

/** Where a research case currently sits in the lifecycle. */
export type CaseStage =
  | 'title_approval'
  | 'research_active'
  | 'internal_review'
  | 'corrections'
  | 'department_clearance'
  | 'external_review'
  | 'defense'
  | 'completion'
  | 'completed';

export type CaseStatus = 'active' | 'completed';

/** How urgent the case is from the academic's point of view. */
export type Attention = 'normal' | 'due_soon' | 'overdue' | 'action_required';

/** A member of the supervisory committee. */
export type SupervisorRole = 'primary' | 'co' | 'committee';

export interface SupervisionMember {
  userId: string;
  name: string;
  role: SupervisorRole;
  specialisation: string;
}

export type TitleStatus = 'submitted' | 'changes_requested' | 'approved' | 'amendment_requested' | 'withdrawn';

export interface TitleEntry {
  id: string;
  title: string;
  status: TitleStatus;
  at: string;
  /** Student note, or the amendment reason. */
  note: string;
  /** Supervisor comment when changes were requested or the title was approved. */
  comment: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
}

export interface StoredFile {
  name: string;
  sizeBytes: number;
  uploadedAt: string;
  /** Original browser file retained until the real two-step upload completes. */
  sourceFile?: File;
  /** API route that returns a short-lived signed download URL for this file (live mode). */
  downloadPath?: string;
}

export interface WorkingDraft {
  file: StoredFile | null;
  savedAt: string | null;
}

export type SubmissionKind = 'draft' | 'final';

/** Review state of one immutable thesis version. */
export type VersionStatus = 'internal_review' | 'changes_requested' | 'approved' | 'superseded';

export interface ThesisVersion {
  id: string;
  kind: SubmissionKind;
  /** Version number within its kind, e.g. 3 for "Final Thesis v3". */
  number: number;
  file: StoredFile;
  submittedAt: string;
  status: VersionStatus;
  /** Correction cycle this version answers, if any. */
  answersCycleId: string | null;
  /** Formal submission that carries this version (live mode). */
  submissionId?: string;
  /** Graduate School processing of this submission; null until the student hands it off (live mode). */
  graduateSchool?: GraduateSchoolReceipt | null;
}

export interface GraduateSchoolReceipt {
  status: 'received' | 'flagged' | 'validated' | 'returned' | 'dispatched';
  receivedAt: string;
  dueAt: string | null;
  returnReason: string | null;
}

export type ReviewKind = 'thesis' | 'title';
export type ReviewStatus = 'pending' | 'approved' | 'changes_requested';

/** One reviewer's decision on one exact thesis version or title proposal. */
export interface Review {
  id: string;
  caseId: string;
  kind: ReviewKind;
  /** Thesis version or title entry under review. */
  subjectId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerRole: SupervisorRole;
  status: ReviewStatus;
  dueAt: string;
  decidedAt: string | null;
  /** Student-visible report or comment. */
  comment: string | null;
  attachment: StoredFile | null;
  /** Correction cycle opened by this review, if any. */
  cycleId: string | null;
  /** Record version, used to detect stale decisions. */
  version: number;
}

export type CorrectionSource = 'internal' | 'external' | 'post_defense';
export type CorrectionRoute = 'internal_verification' | 'external_rereview';
export type CorrectionStatus = 'open' | 'submitted' | 'cleared';

export interface CorrectionRequirement {
  id: string;
  label: string;
  /** Marked by the student. */
  addressed: boolean;
  /** Confirmed by the verifying supervisor. */
  verified: boolean;
}

export interface CorrectionCycle {
  id: string;
  caseId: string;
  number: number;
  source: CorrectionSource;
  route: CorrectionRoute;
  /** Thesis version the corrections were requested on. */
  sourceVersionId: string;
  requestedAt: string;
  dueAt: string;
  requirements: CorrectionRequirement[];
  workingFile: StoredFile | null;
  response: string;
  correctedVersionId: string | null;
  status: CorrectionStatus;
  verifierId: string;
  /** Notes from verifiers returning the cycle. */
  returnNotes: { at: string; by: string; note: string }[];
  version: number;
}

export type ClearanceStatus = 'pending' | 'cleared' | 'returned';

/** Head of Department clearance of a supervisor-approved final thesis. */
export interface DepartmentClearance {
  id: string;
  caseId: string;
  versionId: string;
  status: ClearanceStatus;
  requestedAt: string;
  decidedAt: string | null;
  decidedBy: string | null;
  remarks: string | null;
  version: number;
}

export interface DefenseSchedule {
  title: string;
  startsAt: string;
  venue: string;
  panelSize: number;
  attempt: number;
  versionLabel: string;
  outcome: string | null;
}

export interface ExternalReportContext {
  outcome: string;
  examiner: string;
  submittedAt: string;
  reviewedVersion: string;
  route: CorrectionRoute;
  requirements: string[];
}

export type ActivityActor = 'student' | 'supervisor' | 'hod' | 'graduate_school' | 'system';

export interface CaseActivity {
  id: string;
  at: string;
  text: string;
  actor: ActivityActor;
  /** Shown to the student. Internal-only events stay out of the student view. */
  studentVisible: boolean;
}

export interface ResearchCase {
  id: string;
  studentId: string;
  /** Signed-in account of the student. */
  studentUserId: string | null;
  studentName: string;
  programme: string;
  department: string;
  institution: string;
  academicYear: string;
  status: CaseStatus;
  stage: CaseStage;
  attention: Attention;
  actionOwner: string;
  nextAction: string;
  /** Deadline for the current step, if any. */
  dueAt: string | null;
  completedAt: string | null;
  supervisors: SupervisionMember[];
  titles: TitleEntry[];
  workingDraft: WorkingDraft;
  versions: ThesisVersion[];
  defense: DefenseSchedule | null;
  externalReport: ExternalReportContext | null;
  activity: CaseActivity[];
  /** Record version, used to detect conflicting saves. */
  version: number;
}

export type RepositoryAccess = 'open' | 'institution' | 'embargoed';

export interface RepositoryRecord {
  id: string;
  title: string;
  author: string;
  programme: string;
  department: string;
  institution: string;
  year: number;
  supervisors: string[];
  keywords: string[];
  abstract: string;
  access: RepositoryAccess;
  completedAt: string | null;
  publishedAt: string;
  academicYearId?: string | null;
  academicYearLabel?: string | null;
  downloadAvailable?: boolean;
  file: StoredFile | null;
}
