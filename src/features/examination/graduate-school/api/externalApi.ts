import { ENDPOINTS, gale, galeAll } from '@/shared/api';
import { dataChanges } from '@/shared/utils/emitter';

const E = ENDPOINTS.examination;

/*
 * External examination as Graduate School Staff sees it. Every call sends the
 * institution header, which switches the backend to the staff view.
 */

// ---------------------------------------------------------------- examiner requirement

/** How many external examiners the thesis needs and where that number comes from. */
export interface ExaminerRequirement {
  requiredCount: number | null;
  /** programme, qualification, institution, unconfigured or legacy_assignment. */
  source: string;
  configurationRevision: number | null;
  programmeRevision: number | null;
}

/** Examiner fields carried by the validation and dispatch queues. */
export interface ExaminerProgress {
  examinerRequirement?: ExaminerRequirement;
  examinerSlotsOccupied?: number;
  examinerReportsReceived?: number;
}

/** "Examiners 1 of 2 · 0 reports received", or a note that the count is not configured. Empty when the backend sent nothing. */
export function examinerSummary(item: ExaminerProgress): string {
  const requirement = item.examinerRequirement;
  if (!requirement) return '';
  if (requirement.requiredCount === null) return 'Examiner count not configured';
  const reports = item.examinerReportsReceived ?? 0;
  return `Examiners ${item.examinerSlotsOccupied ?? 0} of ${requirement.requiredCount} · ${reports} report${reports === 1 ? '' : 's'} received`;
}

// ---------------------------------------------------------------- dispatch queue

/** A validated thesis waiting for an external examiner. */
export interface DispatchItem extends ExaminerProgress {
  /** Graduate School processing record id. */
  id: string;
  caseId: string;
  submissionId: string;
  versionId: string;
  versionNumber: number;
  programmeId: string;
  studentProfileId: string;
  studentName: string;
  title: string;
  filename: string;
  /** received, flagged, validated, returned or dispatched. */
  status: string;
  revision: number;
  caseRevision: number;
  receivedAt: string;
  dueAt: string | null;
  /** normal, due_soon, overdue, blocked or manual_attention_required. */
  attention: string;
  reason: string | null;
  availableActions: string[];
}

export const listDispatchQueue = (institutionId: string, q?: string) =>
  galeAll<DispatchItem>(E.graduateSchool.externalDispatch, { institutionId, query: { q: q?.trim() || undefined } });

/** The queue has no single-item read, so the case is found in the full list. */
export async function getDispatchItem(institutionId: string, caseId: string): Promise<DispatchItem | null> {
  const items = await listDispatchQueue(institutionId);
  return items.find((item) => item.caseId === caseId) ?? null;
}

// ---------------------------------------------------------------- examiners

export interface ExaminerCandidate {
  academicId: string;
  displayName: string;
  affiliation: string;
  eligibleFor: { examination: boolean; supervision: boolean };
}

export interface ExaminerSearch {
  items: ExaminerCandidate[];
  /** Set when an email search matches a directory contact. */
  contactMatch: string | null;
}

export const searchExaminers = (institutionId: string, filters: { q?: string; email?: string }) =>
  gale<ExaminerSearch>(E.externalExaminers.search, {
    institutionId,
    query: { q: filters.q?.trim() || undefined, email: filters.email?.trim() || undefined, limit: 20 },
  });

// ---------------------------------------------------------------- assignments

export interface InvitationEvent {
  id: string;
  /** e.g. pending, delivered, accepted, declined, expired, cancelled, superseded. */
  status: string;
  expiresAt: string;
  responseAt: string | null;
  reason: string | null;
}

export interface ReportSummary {
  id: string;
  /** active or superseded. */
  status: string;
  recommendationKey: string;
  recommendationLabel: string;
  replacesId: string | null;
  submittedAt: string;
}

export interface AssignmentListItem {
  id: string;
  caseId: string;
  versionId: string;
  examinerName: string;
  /** e.g. pending, invitation_pending, accepted, reported, declined, expired, cancelled. */
  status: string;
  responseDueAt: string;
  reportDueAt: string;
}

export interface Assignment extends AssignmentListItem {
  processingId: string;
  academicIdentityId: string | null;
  invitedEmail: string;
  revision: number;
  caseRevision: number;
  invitations: InvitationEvent[];
  reports?: ReportSummary[];
}

export const listAssignments = (institutionId: string, status?: string) =>
  galeAll<AssignmentListItem>(E.externalAssignments.list, { institutionId, query: { status } });

export const getAssignment = (institutionId: string, assignmentId: string) =>
  gale<Assignment>(E.externalAssignments.detail(assignmentId), { institutionId });

/** Every assignment for one case, newest first, read in full so revisions and invitation history are current. */
export async function listCaseAssignments(institutionId: string, caseId: string): Promise<Assignment[]> {
  const items = (await listAssignments(institutionId)).filter((item) => item.caseId === caseId);
  const details = await Promise.all(items.map((item) => getAssignment(institutionId, item.id)));
  return details.reverse();
}

/** An examiner chosen from the directory, or a new academic entered by email. */
export interface ExaminerChoice {
  academicId?: string;
  email: string;
  examinerName: string;
}

export interface Deadlines {
  /** ISO timestamps. */
  responseDueAt: string;
  reportDueAt: string;
}

const changed = <T>(result: T): T => {
  dataChanges.notify();
  return result;
};

/** Records the examiner for a validated thesis. Nobody is invited until the assignment is dispatched. */
export const assignExaminer = (institutionId: string, item: DispatchItem, examiner: ExaminerChoice, deadlines: Deadlines, idempotencyKey: string) =>
  gale<Assignment>(E.externalAssignments.assign(item.caseId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      processingId: item.id,
      expectedCaseRevision: item.caseRevision,
      expectedProcessingRevision: item.revision,
      ...(examiner.academicId ? { academicId: examiner.academicId } : {}),
      email: examiner.email.trim(),
      examinerName: examiner.examinerName.trim(),
      ...deadlines,
    },
  }).then(changed);

/** Sends the one-time invitation and moves the case to invitation pending. */
export const dispatchAssignment = (institutionId: string, assignment: Assignment, idempotencyKey: string) =>
  gale<Assignment>(E.graduateSchool.dispatchCase(assignment.caseId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      assignmentId: assignment.id,
      expectedCaseRevision: assignment.caseRevision,
      expectedAssignmentRevision: assignment.revision,
      confirmDispatch: true,
    },
  }).then(changed);

// ---------------------------------------------------------------- invitations

export interface InvitationListItem {
  id: string;
  assignmentId: string;
  caseId: string;
  examinerName: string;
  status: string;
  expiresAt: string;
  createdAt: string;
}

export interface InvitationDetail extends InvitationEvent {
  assignment: AssignmentListItem;
}

export const listInvitations = (institutionId: string, status?: string) =>
  galeAll<InvitationListItem>(E.externalInvitations.list, { institutionId, query: { status } });

export const getInvitation = (institutionId: string, invitationId: string) =>
  gale<InvitationDetail>(E.externalInvitations.detail(invitationId), { institutionId });

/** Revokes the latest pending invitation. */
export const cancelInvitation = (institutionId: string, invitationId: string, assignment: Assignment, reason: string, idempotencyKey: string) =>
  gale<{ id: string; status: string }>(E.externalInvitations.cancel(invitationId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedAssignmentRevision: assignment.revision, reason: reason.trim() },
  }).then(changed);

/** Invalidates the latest unresolved invitation and sends a fresh one to the same academic. */
export const resendInvitation = (institutionId: string, invitationId: string, assignment: Assignment, reason: string, deadlines: Deadlines, idempotencyKey: string) =>
  gale<Assignment>(E.externalInvitations.resend(invitationId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedAssignmentRevision: assignment.revision, reason: reason.trim(), ...deadlines },
  }).then(changed);

/** After a decline, expiry or cancellation: a new assignment for the same thesis version. It still has to be dispatched. */
export const replaceExaminer = (
  institutionId: string,
  invitationId: string,
  assignment: Assignment,
  reason: string,
  examiner: ExaminerChoice,
  deadlines: Deadlines,
  idempotencyKey: string,
) =>
  gale<Assignment>(E.externalInvitations.replace(invitationId), {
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

// ---------------------------------------------------------------- reports

export interface ExternalReport {
  id: string;
  assignmentId: string;
  versionId: string;
  caseId?: string;
  recommendationKey: string;
  recommendationLabel: string;
  configurationRevision: number;
  replacesId: string | null;
  comments: string;
  status: string;
  supersessionReason: string | null;
  submittedAt: string;
}

export const getReport = (institutionId: string, reportId: string) => gale<ExternalReport>(E.externalReports.detail(reportId), { institutionId });

/** Marks an incorrect report superseded so the examiner can submit a linked replacement. The original is kept. */
export const supersedeReport = (institutionId: string, reportId: string, assignment: Assignment, reason: string, idempotencyKey: string) =>
  gale<{ id: string; status: string }>(E.externalReports.supersede(reportId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedAssignmentRevision: assignment.revision, reason: reason.trim() },
  }).then(changed);
