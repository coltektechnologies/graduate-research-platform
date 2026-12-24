import { ENDPOINTS, gale, galeAll, resolveInstitutionId } from '@/shared/api';
import { dataChanges } from '@/shared/utils/emitter';
import type { StoredFile } from '@/shared/types/lifecycle';
import type { SessionUser } from '@/shared/types/platform';
import { saveDraft } from './studentApi';

const PD = ENDPOINTS.examination.postDefenseCorrections;

export interface StudentPostDefenseCycle {
  id: string;
  caseId: string;
  status: string;
  revision: number;
  caseRevision: number;
  actionOwner: string;
  verificationMode: string | null;
  items: { id: string; position: number; instruction: string }[];
  submissions: { id: string; versionId: string; versionNumber: number; filename: string; submittedAt: string }[];
  verifications: { id: string; submissionId: string; status: string; reason: string | null; decidedAt: string | null }[];
  clearance: { id: string; createdAt: string } | null;
  blockedReasons: string[];
  availableActions: string[];
  createdAt: string;
}

const institution = async () => {
  const id = await resolveInstitutionId();
  if (!id) throw new Error('Select an institution workspace first.');
  return id;
};

/** The student's own post-defense correction workspaces for one case, newest first. */
export async function listMyPostDefenseCycles(caseId: string): Promise<StudentPostDefenseCycle[]> {
  const institutionId = await institution();
  const rows = await galeAll<{ id: string }>(PD.list, { institutionId, query: { caseId, limit: 25 } }, 4);
  const cycles = await Promise.all(rows.map((row) => gale<StudentPostDefenseCycle>(PD.detail(row.id), { institutionId })));
  return cycles.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

/**
 * Puts the corrected PDF in the working draft, then submits it. That creates a new immutable thesis version
 * and routes it to the required supervisors.
 */
export async function submitPostDefenseThesis(user: SessionUser, cycle: StudentPostDefenseCycle, file: StoredFile, idempotencyKey: string) {
  const institutionId = await institution();
  await saveDraft(user, cycle.caseId, file, 0, 'FINAL_THESIS');
  const working = await gale<{ draft: { revision: number } | null }>(ENDPOINTS.lifecycle.cases.workingDraft(cycle.caseId), { institutionId });
  if (!working.draft) throw new Error('Attach the corrected thesis PDF before submitting.');
  const result = await gale<StudentPostDefenseCycle>(PD.submit(cycle.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedRevision: cycle.revision, expectedCaseRevision: cycle.caseRevision, expectedDraftRevision: working.draft.revision },
  });
  dataChanges.notify();
  return result;
}

export const getMyPostDefenseFile = async (cycleId: string, submissionId: string) => {
  const institutionId = await institution();
  return gale<{ downloadUrl: string }>(PD.download(cycleId, submissionId), { institutionId });
};
