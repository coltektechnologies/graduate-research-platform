import { ENDPOINTS, gale, galeAll, type GalePage } from '@/shared/api';
import { listResearchCases, type CaseListItem } from './casesApi';

const E = ENDPOINTS.examination;

// ------------------------------------------------------------ final approval

/**
 * Cases waiting for academic final approval. Since the December 2026 API update the
 * Primary Supervisor signs off first and Graduate School Staff or an Administrator
 * approves, so completed defenses owned by the Graduate School are included too.
 */
export async function listFinalApprovals(institutionId: string): Promise<CaseListItem[]> {
  const [legacy, completed] = await Promise.all([
    listResearchCases(institutionId, { actionOwner: 'academic_final_approver' }),
    listResearchCases(institutionId, { stage: 'defense_completed' }),
  ]);
  const seen = new Set<string>();
  return [...legacy, ...completed].filter((item) => !seen.has(item.id) && Boolean(seen.add(item.id)));
}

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
  /** Set once the Primary Supervisor has signed off the exact thesis version. */
  supervisorSignoffId: string | null;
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

/**
 * action=supervisor_signoff: the Primary Supervisor signs off the exact thesis and outcome.
 * action=approve: Graduate School Staff or an Administrator confirms. Irreversible: closes
 * the case and hands it to repository processing.
 */
export const approveFinalThesis = (
  institutionId: string,
  readiness: FinalApprovalReadiness,
  idempotencyKey: string,
  action: 'approve' | 'supervisor_signoff' = 'approve',
) =>
  gale<FinalApprovalReadiness>(E.academicFinalApproval(readiness.caseId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      action,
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

/** First step of recording graduation: GS Staff or an Administrator prepares, only an Administrator confirms. */
export interface GraduationPreparation {
  status: 'prepared';
  preparationId: string;
  officialDate: string;
  academicYearId: string;
  entries: { enrolmentId: string; eligibilityToken: string; grantId: string | null }[];
}

export type GraduationStep = { action: 'prepare' } | { action: 'confirm'; preparationId: string };

export const isPreparation = (value: unknown): value is GraduationPreparation =>
  typeof value === 'object' && value !== null && (value as { status?: string }).status === 'prepared';

/** One enrolment. Prepare returns a preparation; confirm returns the graduation result. */
export async function recordGraduation(
  institutionId: string,
  candidate: GraduationCandidate,
  input: GraduationInput,
  step: GraduationStep,
  idempotencyKey: string,
): Promise<GraduationPreparation | GraduationResult> {
  return gale<GraduationPreparation | GraduationResult>(E.graduation.record(candidate.enrolmentId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { ...input, eligibilityToken: candidate.eligibilityToken, ...step },
  });
}

export interface BulkGraduationResult {
  processed: GraduationResult[];
  blocked: GraduationResult[];
  failed: { enrolmentId: string; code?: string; message?: string }[];
}

/** At most 100 enrolments a call, sharing one official date and academic year. */
export async function recordGraduationBulk(
  institutionId: string,
  candidates: readonly GraduationCandidate[],
  input: GraduationInput,
  step: GraduationStep,
  idempotencyKey: string,
): Promise<GraduationPreparation | BulkGraduationResult> {
  return gale<GraduationPreparation | BulkGraduationResult>(E.graduation.bulk, {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      ...input,
      ...step,
      entries: candidates.slice(0, 100).map((item) => ({ enrolmentId: item.enrolmentId, eligibilityToken: item.eligibilityToken })),
    },
  });
}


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
