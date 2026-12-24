import { ENDPOINTS, gale, galeAll, type GalePage } from '@/shared/api';
import { listResearchCases, type CaseListItem } from './casesApi';

const E = ENDPOINTS.examination;

// ------------------------------------------------------------ final approval

/** Cases waiting on the Academic Final Approver. */
export const listFinalApprovals = (institutionId: string): Promise<CaseListItem[]> =>
  listResearchCases(institutionId, { actionOwner: 'academic_final_approver' });

export interface FinalApprovalReadiness {
  caseId: string;
  programmeId: string;
  studentName: string;
  title: string | null;
  caseRevision: number;
  stage: string;
  outcomeId: string | null;
  outcomeCategory: string | null;
  versionId: string | null;
  approvalId: string | null;
  approvedAt: string | null;
  /** ready, blocked or approved. */
  status: string;
  blockedReasons: string[];
  availableActions: string[];
  fileRoute: string | null;
}

export const getFinalApproval = (institutionId: string, caseId: string) =>
  gale<FinalApprovalReadiness>(E.academicFinalApproval(caseId), { institutionId });

/** Short-lived (about 60 seconds) URL for the exact final thesis version. Open it straight away. */
export const getFinalApprovalFile = (institutionId: string, caseId: string) =>
  gale<{ versionId: string; downloadUrl: string; expiresAt: string }>(E.academicFinalApprovalFile(caseId), { institutionId });

/** Irreversible: closes the case and hands it to repository processing. */
export const approveFinalThesis = (institutionId: string, readiness: FinalApprovalReadiness, idempotencyKey: string) =>
  gale<FinalApprovalReadiness>(E.academicFinalApproval(readiness.caseId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      expectedCaseRevision: readiness.caseRevision,
      expectedOutcomeId: readiness.outcomeId,
      expectedVersionId: readiness.versionId,
    },
  });

// ------------------------------------------------------------ graduation

export interface ActiveHold {
  id: string;
  type: string;
  reason: string;
  reviewAt: string | null;
  expiresAt: string | null;
  reviewDue: boolean;
}

export interface GraduationCandidate {
  enrolmentId: string;
  studentProfileId: string;
  studentName: string;
  identifiers: { kind: string; value: string }[];
  programmeId: string;
  programmeName: string;
  qualificationLevel: string;
  caseId: string | null;
  repositoryStatus: string | null;
  /** eligible, blocked or graduated. */
  status: string;
  blockedReasons: string[];
  eligibilityToken: string | null;
  activeHolds: ActiveHold[];
  availableActions: string[];
}

export interface AcademicYearOption {
  id: string;
  label: string;
  startsOn: string;
  endsOn: string;
}

export interface GraduationQueue {
  items: GraduationCandidate[];
  academicYearOptions: AcademicYearOption[];
}

interface QueuePage extends GalePage<GraduationCandidate> {
  academicYearOptions?: AcademicYearOption[];
}

export async function getGraduationQueue(institutionId: string, filters: { q?: string; status?: string }): Promise<GraduationQueue> {
  const items: GraduationCandidate[] = [];
  let academicYearOptions: AcademicYearOption[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < 10; page += 1) {
    const data = await gale<QueuePage>(E.graduation.queue, {
      institutionId,
      query: { q: filters.q?.trim() || undefined, status: filters.status || undefined, limit: 100, cursor },
    });
    items.push(...data.items);
    if (data.academicYearOptions?.length) academicYearOptions = data.academicYearOptions;
    if (!data.page?.hasNextPage || !data.page.nextCursor) break;
    cursor = data.page.nextCursor;
  }
  return { items, academicYearOptions };
}

export interface GraduationRecord {
  id: string;
  enrolmentId: string;
  studentName: string;
  programmeName: string;
  qualificationLevel: string;
  academicYearLabel: string;
  officialDate: string;
  recordedAt: string;
}

export const listGraduationRecords = (institutionId: string, q?: string) =>
  galeAll<GraduationRecord>(E.graduation.records, { institutionId, query: { q: q?.trim() || undefined } }, 10);

export interface GraduationInput {
  officialDate: string;
  academicYearId: string;
}

export interface GraduationResult {
  enrolmentId: string;
  /** graduated or blocked. */
  status: string;
  blockedReasons?: string[];
}

export const recordGraduation = (
  institutionId: string,
  candidate: GraduationCandidate,
  input: GraduationInput,
  idempotencyKey: string,
) =>
  gale<GraduationResult>(E.graduation.record(candidate.enrolmentId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { ...input, eligibilityToken: candidate.eligibilityToken },
  });

export interface BulkGraduationResult {
  processed: GraduationResult[];
  blocked: GraduationResult[];
  failed: { enrolmentId: string; code?: string; message?: string }[];
}

/** At most 100 enrolments a call, sharing one official date and academic year. */
export const recordGraduationBulk = (
  institutionId: string,
  candidates: readonly GraduationCandidate[],
  input: GraduationInput,
  idempotencyKey: string,
) =>
  gale<BulkGraduationResult>(E.graduation.bulk, {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      ...input,
      entries: candidates.slice(0, 100).map((item) => ({ enrolmentId: item.enrolmentId, eligibilityToken: item.eligibilityToken })),
    },
  });

// ------------------------------------------------------------ holds

export interface Hold {
  id: string;
  type: string;
  blockingScope: string;
  reason: string;
  effectiveAt: string;
  expiresAt: string | null;
  /** active or cleared. */
  status: string;
  resolutionNote: string | null;
  clearedAt: string | null;
  revision: number;
}

export const listHolds = (institutionId: string, enrolmentId: string) =>
  galeAll<Hold>(E.holds.list(enrolmentId), { institutionId, query: { limit: 25 } }, 10);

export const placeHold = (
  institutionId: string,
  enrolmentId: string,
  input: { type: string; reason: string },
  idempotencyKey: string,
) =>
  gale<Hold>(E.holds.place(enrolmentId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      type: input.type,
      blockingScope: 'graduation',
      reason: input.reason,
      effectiveAt: new Date().toISOString(),
      reviewAt: null,
      expiresAt: null,
      expiryBehavior: null,
    },
  });

export const clearHold = (institutionId: string, enrolmentId: string, hold: Hold, resolutionNote: string, idempotencyKey: string) =>
  gale<Hold>(E.holds.clear(enrolmentId, hold.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedRevision: hold.revision, resolutionNote },
  });
