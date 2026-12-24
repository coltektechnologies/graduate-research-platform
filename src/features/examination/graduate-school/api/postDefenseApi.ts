import { ENDPOINTS, gale, galeAll } from '@/shared/api';
import { dataChanges } from '@/shared/utils/emitter';

const PD = ENDPOINTS.examination.postDefenseCorrections;

const changed = <T>(result: T): T => {
  dataChanges.notify();
  return result;
};

export interface PostDefenseListItem {
  id: string;
  caseId: string;
  attemptId: string;
  outcomeId: string;
  sourceVersionId: string;
  studentName: string;
  title: string;
  status: string;
  revision: number;
  caseRevision: number;
  verificationMode: string | null;
  actionOwner: string;
  blockedReasons: string[];
  createdAt: string;
}

export interface PostDefenseCycle extends PostDefenseListItem {
  programmeId: string;
  caseStage: string;
  enrolmentStatus: string;
  configurationRevision: number | null;
  items: { id: string; position: number; instruction: string }[];
  submissions: { id: string; versionId: string; versionNumber: number; filename: string; submittedAt: string }[];
  verifications: {
    id: string;
    submissionId: string;
    versionId: string;
    supervisorAssignmentId: string;
    status: string;
    reason: string | null;
    decidedAt: string | null;
  }[];
  clearance: { id: string; submissionId: string; versionId: string; createdAt: string } | null;
  history: { id: string; action: string; reason: string | null; createdAt: string }[];
  availableActions: string[];
}

export const listPostDefenseCycles = (institutionId: string, filters: { status?: string; caseId?: string; q?: string } = {}) =>
  galeAll<PostDefenseListItem>(
    PD.list,
    { institutionId, query: { status: filters.status || undefined, caseId: filters.caseId || undefined, q: filters.q?.trim() || undefined, limit: 25 } },
    8,
  );

export const getPostDefenseCycle = (institutionId: string, cycleId: string) => gale<PostDefenseCycle>(PD.detail(cycleId), { institutionId });

/** Short-lived URL for one exact corrected thesis version. */
export const getPostDefenseFile = (institutionId: string, cycleId: string, submissionId: string) =>
  gale<{ versionId: string; downloadUrl: string; expiresAt: string }>(PD.download(cycleId, submissionId), { institutionId });

/** Retries supervisor routing after a missing setting or supervisor is fixed. The submitted version is unchanged. */
export const routePostDefenseVerification = (institutionId: string, cycle: PostDefenseCycle, reason: string, idempotencyKey: string) =>
  gale<PostDefenseCycle>(PD.routeVerification(cycle.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedRevision: cycle.revision, expectedCaseRevision: cycle.caseRevision, reason: reason.trim() },
  }).then(changed);

/** Confirms every required supervisor verified the current corrected thesis. Final approval stays separate. */
export const clearPostDefenseCycle = (institutionId: string, cycle: PostDefenseCycle, idempotencyKey: string) =>
  gale<PostDefenseCycle>(PD.clear(cycle.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedRevision: cycle.revision, expectedCaseRevision: cycle.caseRevision },
  }).then(changed);
