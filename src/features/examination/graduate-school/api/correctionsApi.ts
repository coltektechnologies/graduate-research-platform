import { ENDPOINTS, gale, galeAll } from '@/shared/api';
import { dataChanges } from '@/shared/utils/emitter';
import type { Assignment, Deadlines, ExaminerChoice } from './externalApi';

const L = ENDPOINTS.lifecycle;
const X = ENDPOINTS.examination;

/*
 * Correction cycles opened from an external report, before the defense, as
 * Graduate School sees them. Post-defense corrections are a separate workflow.
 */

const changed = <T>(result: T): T => {
  dataChanges.notify();
  return result;
};

// ---------------------------------------------------------------- after a report

export interface RoutingPreview {
  caseId: string;
  reportId: string;
  /** resolved: a route is mapped; unresolved: the recommendation has no route; unavailable: no cycle can open now. */
  status: 'resolved' | 'unresolved' | 'unavailable';
  reason?: string;
  versionId?: string;
  recommendationKey?: string;
  /** internal_verification or external_re_review. */
  route?: string;
  source?: string;
  configurationRevision?: number | null;
  needsAttention?: boolean;
  nextStep?: string | null;
  availableActions: string[];
}

export const getRoutingPreview = (institutionId: string, caseId: string, reportId: string) =>
  gale<RoutingPreview>(L.correctionCycles.routingPreview(caseId, reportId), { institutionId });

export interface NewCycle {
  instructions: string;
  items: string[];
  /** ISO timestamp, or null for no student deadline. */
  studentDueAt: string | null;
}

/** Opens a draft cycle from the active report. The student sees nothing until it is released. */
export const createCycle = (institutionId: string, caseId: string, reportId: string, caseRevision: number, input: NewCycle, idempotencyKey: string) =>
  gale<CorrectionCycle>(L.correctionCycles.create(caseId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      reportId,
      expectedCaseRevision: caseRevision,
      instructions: input.instructions.trim(),
      items: input.items.map((item) => item.trim()).filter(Boolean),
      studentDueAt: input.studentDueAt,
    },
  }).then(changed);

/** Records that the case may go to defense on the strength of the active report. It does not schedule anything. */
export const recordDefenseClearance = (institutionId: string, caseId: string, caseRevision: number, reportId: string, versionId: string, reason: string, idempotencyKey: string) =>
  gale<{ clearanceId: string; caseId: string; status: string }>(L.correctionCycles.defenseClearance(caseId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedCaseRevision: caseRevision, sourceReportId: reportId, expectedVersionId: versionId, reason: reason.trim() },
  }).then(changed);

// ---------------------------------------------------------------- cycles

export interface CycleListItem {
  id: string;
  caseId: string;
  status: string;
  route: string;
  studentName: string;
  title: string;
  actionOwner: string;
  nextAction: string;
  attention: string;
  studentDueAt: string | null;
  revision: number;
  createdAt: string;
}

export interface CorrectionCycle extends Omit<CycleListItem, 'attention' | 'createdAt'> {
  reportId: string | null;
  sourceVersionId: string;
  recommendationKey: string;
  routeEvidence: { source: string; routingRevision: number } | null;
  caseRevision: number;
  instructions: string;
  items: string[];
  releasedAt: string | null;
  fullReportVisible: boolean;
  verificationMode: string | null;
  handoffMode: string | null;
  submissions: { id: string; versionId: string; versionNumber: number; submittedAt: string }[];
  verifications: { id?: string; submissionId: string; supervisorAssignmentId?: string; status: string; reason: string | null }[];
  externalAssignment: { assignmentId: string; status: string; handoffMode: string; noticeStatus: string | null; invitationSent: boolean } | null;
  history: { action: string; reason: string | null; createdAt: string }[];
  availableActions: string[];
}

export const listCycles = (institutionId: string, filters: { q?: string; status?: string; caseId?: string } = {}) =>
  galeAll<CycleListItem>(L.correctionCycles.list, {
    institutionId,
    query: { q: filters.q?.trim() || undefined, status: filters.status || undefined, caseId: filters.caseId },
  });

export const getCycle = (institutionId: string, cycleId: string) => gale<CorrectionCycle>(L.correctionCycles.detail(cycleId), { institutionId });

const revisions = (cycle: CorrectionCycle) => ({ expectedRevision: cycle.revision, expectedCaseRevision: cycle.caseRevision });

/** Shows the instructions to the student. */
export const releaseCycle = (institutionId: string, cycle: CorrectionCycle, idempotencyKey: string) =>
  gale<CorrectionCycle>(L.correctionCycles.release(cycle.id), { method: 'POST', institutionId, idempotencyKey, body: revisions(cycle) }).then(changed);

/** After the student submits: send for supervisor verification or external re-review. Re-review needs deadlines. */
export const routeCycle = (institutionId: string, cycle: CorrectionCycle, route: 'internal_verification' | 'external_re_review', deadlines: Deadlines | null, idempotencyKey: string) =>
  gale<CorrectionCycle>(L.correctionCycles.route(cycle.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { ...revisions(cycle), confirmRoute: route, ...(route === 'external_re_review' && deadlines ? deadlines : {}) },
  }).then(changed);

/** Confirms the verification or re-review is done. It does not schedule the defense. */
export const clearCycle = (institutionId: string, cycle: CorrectionCycle, idempotencyKey: string) =>
  gale<CorrectionCycle>(L.correctionCycles.clear(cycle.id), { method: 'POST', institutionId, idempotencyKey, body: revisions(cycle) }).then(changed);

/** Ends a cycle opened from a wrong report and cancels its outstanding work. History stays. */
export const supersedeCycle = (institutionId: string, cycle: CorrectionCycle, reason: string, idempotencyKey: string) =>
  gale<CorrectionCycle>(L.correctionCycles.supersede(cycle.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { ...revisions(cycle), reason: reason.trim() },
  }).then(changed);

export const correctedVersionPath = (cycleId: string, submissionId: string) => L.correctionCycles.download(cycleId, submissionId);

// ---------------------------------------------------------------- external re-review

/** Sends the re-review invitation or continuation notice for a correction's examiner assignment. Safe to repeat. */
export const dispatchReReview = (institutionId: string, assignmentId: string, idempotencyKey: string) =>
  gale<Assignment>(X.externalAssignments.dispatchCorrection(assignmentId), { method: 'POST', institutionId, idempotencyKey }).then(changed);

/** After the examiner declines the re-review: a new examiner for the same corrected version. Dispatch it afterwards. */
export const replaceReReviewer = (institutionId: string, assignment: Assignment, reason: string, examiner: ExaminerChoice, deadlines: Deadlines, idempotencyKey: string) =>
  gale<Assignment>(X.externalAssignments.replaceCorrection(assignment.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      expectedAssignmentRevision: assignment.revision,
      reason: reason.trim(),
      ...(examiner.academicId ? { academicId: examiner.academicId } : {}),
      email: examiner.email.trim(),
      examinerName: examiner.examinerName.trim(),
      ...deadlines,
    },
  }).then(changed);
