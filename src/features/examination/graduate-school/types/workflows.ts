export type WorkflowAttention = 'Normal' | 'Due soon' | 'Overdue' | 'Manual attention' | 'Action required';
export type ValidationStatus = 'New' | 'Blocked' | 'Validated';
export type DispatchStatus = 'Ready' | 'Blocked' | 'Waiting' | 'Dispatched';
export type ReportRoute = 'Internal verification' | 'External re-review';
export type ActionResult = { ok: true } | { ok: false; message: string };

export interface GraduateSchoolCase {
  id: string;
  student: string;
  programme: string;
  stage: string;
  owner: string;
  attention: WorkflowAttention;
  title: string;
  nextAction: string;
}

export interface ValidationChecklistItem {
  label: string;
  complete: boolean;
}

export interface SubmissionValidation {
  caseId: string;
  /** "Examiners 1 of 2 · 0 reports received"; empty when the backend sends no examiner fields. */
  examiners?: string;
  student: string;
  thesisVersion: string;
  submitted: string;
  status: ValidationStatus;
  fileName: string;
  fileSize: string;
  fileChecks: string;
  checklist: ValidationChecklistItem[];
  blockReason?: string;
}

export interface ExternalDispatch {
  caseId: string;
  student: string;
  packageVersion: string;
  status: DispatchStatus;
  note: string;
  examiner?: string;
  examinerInstitution?: string;
  examinerSpeciality?: string;
  examinerAvailable?: boolean;
  activeAssignments?: number;
  medianTurnaround?: string;
  responseDue: string;
  reportDue: string;
}

export interface ExternalReport {
  caseId: string;
  student: string;
  packageVersion: string;
  title: string;
  decision: string;
  examiner: string;
  submitted: string;
  visibility: string;
  requirements: string[];
  selectedRoute: ReportRoute;
  processed: boolean;
}

export interface CorrectionRequirement {
  label: string;
  status: 'Addressed' | 'Awaiting verification' | 'Verified';
}

export interface CorrectionCycle {
  caseId: string;
  student: string;
  cycle: number;
  route: string;
  source: string;
  opened: string;
  owner: string;
  deadline: string;
  correctedVersion: string;
  requirements: CorrectionRequirement[];
}

export interface CorrectionClearance {
  caseId: string;
  student: string;
  defenseAttempt: string;
  outcome: string;
  defenseDate: string;
  panelItems: number;
  submittedDate: string;
  supervisor: string;
  verifiedDate: string;
  evidence: CorrectionRequirement[];
  cleared: boolean;
}

export interface FinalApproval {
  caseId: string;
  student: string;
  items: { label: string; value: string; complete: boolean }[];
  authoritativeThesis: string;
  granted: boolean;
}

export interface NewResearchCase {
  student: string;
  programme: string;
  indexNumber: string;
  academicYear: string;
  startDate: string;
  stage: string;
  owner: string;
  note: string;
}

export interface GraduateSchoolWorkflowState {
  cases: GraduateSchoolCase[];
  validations: SubmissionValidation[];
  dispatches: ExternalDispatch[];
  reports: ExternalReport[];
  correctionCycles: CorrectionCycle[];
  correctionClearances: CorrectionClearance[];
  finalApprovals: FinalApproval[];
}
