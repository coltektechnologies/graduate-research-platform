import { ENDPOINTS, gale, galeAll, resolveInstitutionId } from '@/shared/api';
import { dataChanges } from '@/shared/utils/emitter';

const V = ENDPOINTS.examination.postDefenseVerifications;
const PD = ENDPOINTS.examination.postDefenseCorrections;

export interface VerificationListItem {
  id: string;
  cycleId: string;
  caseId: string;
  submissionId: string;
  versionId: string;
  status: string;
  studentName: string;
  revision: number;
  caseRevision: number;
  createdAt: string;
  availableActions: string[];
}

export interface VerificationDetail {
  assignmentId: string;
  cycleId: string;
  submissionId: string;
  versionId: string;
  status: string;
  /** From the list row: the detail read does not carry it. */
  revision: number;
  cycle: {
    id: string;
    caseId: string;
    studentName: string;
    title: string;
    items: { id: string; position: number; instruction: string }[];
    submissions: { id: string; versionId: string; versionNumber: number; filename: string; submittedAt: string }[];
    verifications: { id: string; submissionId: string; status: string; reason: string | null; decidedAt: string | null }[];
  };
  availableActions: string[];
}

const institution = async () => {
  const id = await resolveInstitutionId();
  if (!id) throw new Error('Select an institution workspace first.');
  return id;
};

/** Post-defense verification work assigned to the signed-in supervisor. */
export const listMyPostDefenseVerifications = async () =>
  galeAll<VerificationListItem>(V.list, { institutionId: await institution(), query: { limit: 25 } }, 8);

export async function getPostDefenseVerification(assignmentId: string): Promise<VerificationDetail> {
  const institutionId = await institution();
  const detail = await gale<Omit<VerificationDetail, 'revision'>>(V.detail(assignmentId), { institutionId });
  const rows = await galeAll<VerificationListItem>(V.list, { institutionId, query: { caseId: detail.cycle.caseId, limit: 25 } }, 4);
  const row = rows.find((item) => item.id === assignmentId);
  if (!row) throw new Error('This verification is no longer assigned to you.');
  return { ...detail, revision: row.revision };
}

export const getVerificationFile = async (cycleId: string, submissionId: string) =>
  gale<{ downloadUrl: string }>(PD.download(cycleId, submissionId), { institutionId: await institution() });

/** Verifies the exact submitted version. The last required verification readies the case for Graduate School clearance. */
export async function verifyPostDefense(item: VerificationDetail, note: string, idempotencyKey: string) {
  const result = await gale(V.verify(item.assignmentId), {
    method: 'POST',
    institutionId: await institution(),
    idempotencyKey,
    body: { expectedRevision: item.revision, expectedSubmissionId: item.submissionId, ...(note.trim() ? { note: note.trim() } : {}) },
  });
  dataChanges.notify();
  return result;
}

/** Returns the work to the student. The submitted version stays in history. */
export async function requestPostDefenseChanges(item: VerificationDetail, reason: string, idempotencyKey: string) {
  const result = await gale(V.requestChanges(item.assignmentId), {
    method: 'POST',
    institutionId: await institution(),
    idempotencyKey,
    body: { expectedRevision: item.revision, expectedSubmissionId: item.submissionId, reason: reason.trim() },
  });
  dataChanges.notify();
  return result;
}
