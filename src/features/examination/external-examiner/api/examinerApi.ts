import { ENDPOINTS, gale, galeAll } from '@/shared/api';
import { dataChanges } from '@/shared/utils/emitter';

const E = ENDPOINTS.examination;

/*
 * The external examiner's own view. No institution header is sent: the
 * backend then answers for the signed-in academic across institutions.
 */

export interface MyInvitation {
  id: string;
  assignmentId: string;
  caseId: string;
  examinerName: string;
  status: string;
  expiresAt: string;
  createdAt: string;
}

export interface MyAssignmentListItem {
  id: string;
  institutionId: string;
  caseId: string;
  versionId: string;
  /** accepted or reported for the examiner's own list. */
  status: string;
  reportDueAt: string;
}

export interface RecommendationChoice {
  key: string;
  label: string;
}

/** Report fields the examiner sees on their own submissions. The backend leaves the shape open. */
export interface MyReport {
  id?: string;
  reportId?: string;
  status?: string;
  recommendationKey?: string;
  recommendationLabel?: string;
  replacesId?: string | null;
  submittedAt?: string;
}

export interface MyAssignment extends MyAssignmentListItem {
  title: string;
  filename: string;
  revision: number;
  responseDueAt: string;
  reportRecommendations: RecommendationChoice[];
  /** False until the institution configures recommendation choices; reports cannot be submitted before then. */
  reportSubmissionConfigured: boolean;
  /** Saved private comments, if any. */
  reportDraft: string | null;
  reports: MyReport[];
  availableActions: string[];
}

export interface SavedDraft {
  revision: number;
  recommendationKey: string;
  comments: string;
  updatedAt: string;
}

export const listMyInvitations = () => galeAll<MyInvitation>(E.externalInvitations.list);

export const listMyAssignments = () => galeAll<MyAssignmentListItem>(E.externalAssignments.list);

export const getMyAssignment = (assignmentId: string) => gale<MyAssignment>(E.externalAssignments.detail(assignmentId));

/** Short-lived (about 60 seconds) link to the exact thesis version for this assignment. */
export const getThesisLink = (assignmentId: string) =>
  gale<{ versionId: string; downloadUrl: string; expiresAt: string }>(E.externalAssignments.thesisDownload(assignmentId));

/** Saves private draft text. Graduate School is not told and nothing is formal yet. */
export const saveReportDraft = (assignmentId: string, input: { expectedRevision: number | null; recommendationKey: string | null; comments: string }) =>
  gale<SavedDraft>(E.externalAssignments.saveReportDraft(assignmentId), { method: 'POST', body: input });

/** Turns the saved draft into the immutable report. Can only happen once per assignment. */
export const submitReport = (assignmentId: string, assignmentRevision: number, draftRevision: number, idempotencyKey: string) =>
  gale<{ reportId: string; status: string }>(E.externalAssignments.submitReport(assignmentId), {
    method: 'POST',
    idempotencyKey,
    body: { expectedAssignmentRevision: assignmentRevision, expectedDraftRevision: draftRevision, confirmSubmission: true },
  }).then((result) => {
    dataChanges.notify();
    return result;
  });

/** After Graduate School supersedes a report: submit the saved draft as its linked replacement. */
export const submitReplacementReport = (reportId: string, assignmentRevision: number, draftRevision: number, idempotencyKey: string) =>
  gale<{ reportId: string; status: string }>(E.externalReports.replacement(reportId), {
    method: 'POST',
    idempotencyKey,
    body: { expectedAssignmentRevision: assignmentRevision, expectedDraftRevision: draftRevision, confirmSubmission: true },
  }).then((result) => {
    dataChanges.notify();
    return result;
  });

/** For a correction re-review sent as a direct continuation: say no with a reason so Graduate School can replace you. */
export const declineContinuation = (assignmentId: string, assignmentRevision: number, reason: string) =>
  gale<{ assignmentId: string; status: string; correctionCycleId: string }>(E.externalAssignments.declineContinuation(assignmentId), {
    method: 'POST',
    body: { expectedAssignmentRevision: assignmentRevision, reason: reason.trim() },
  }).then((result) => {
    dataChanges.notify();
    return result;
  });

export type AcceptInput = { token: string; password: string } | { token: string; useExistingAccount: true };

/** Accepts with the emailed token. A new examiner sets a password; a signed-in academic uses their account. */
export const acceptInvitation = (invitationId: string, input: AcceptInput) =>
  gale<{ assignmentId: string; status: string; createdAccount: boolean }>(E.externalInvitations.accept(invitationId), { method: 'POST', body: input });

export const declineInvitation = (invitationId: string, token: string, reason: string) =>
  gale<{ status: string }>(E.externalInvitations.decline(invitationId), { method: 'POST', body: { token, reason: reason.trim() } });

// ---------------------------------------------------------------- draft revision memory

/*
 * The assignment read returns the draft text but not its revision or chosen
 * recommendation, so both are remembered for this tab after each save.
 */
const draftKey = (assignmentId: string) => `gale.examiner-draft.${assignmentId}`;

export const rememberDraft = (assignmentId: string, draft: SavedDraft) => {
  try {
    sessionStorage.setItem(draftKey(assignmentId), JSON.stringify({ revision: draft.revision, recommendationKey: draft.recommendationKey }));
  } catch {
    // Storage can be unavailable (private mode); the next save then starts from the server's answer.
  }
};

export const recallDraft = (assignmentId: string): { revision: number; recommendationKey: string } | null => {
  try {
    const raw = sessionStorage.getItem(draftKey(assignmentId));
    return raw ? (JSON.parse(raw) as { revision: number; recommendationKey: string }) : null;
  } catch {
    return null;
  }
};
