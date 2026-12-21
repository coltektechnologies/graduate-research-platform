import { ApiError, ENDPOINTS, gale, resolveInstitutionId } from '@/shared/api';
import { APP_CONFIG } from '@/shared/config/app';
import { getGraduateSchoolWorkflow } from '@/mocks/graduateSchoolWorkflows';
import type { SubmissionValidation, ValidationStatus } from '../types/workflows';

export interface CreateResearchCaseInput {
  enrolmentId: string;
}

export interface CreatedResearchCase {
  id: string;
  institutionId: string;
  enrolmentId: string;
  programmeId: string;
  currentStage: string;
  actionOwner: string;
  nextAction: string;
  attention: string;
  titleState: string;
  currentApprovedTitle: string | null;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchCaseDetail {
  id: string;
  institutionId: string;
  enrolmentId: string;
  programmeId: string;
  currentStage: string;
  actionOwner: string;
  nextAction: string;
  attention: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
  titleState: string;
  currentApprovedTitle: string | null;
}

export interface ResearchCaseTimelineItem {
  id: string;
  source: string;
  resourceId: string;
  action: string;
  actorId: string;
  actorRole: string;
  reason: string | null;
  createdAt: string;
}

export interface ResearchCaseTimelinePage {
  items: ResearchCaseTimelineItem[];
  hasMore: boolean;
  nextCursor: string | null;
  page: {
    count: number;
    hasNextPage: boolean;
    nextCursor: string | null;
  };
}

export interface ResearchTitleProposal {
  id: string;
  title: string;
  status: string;
  feedback: string | null;
  submittedAt: string;
}

export interface ResearchTitleAmendment {
  id: string;
  proposedTitle: string;
  requestReason: string;
  status: string;
  decisionReason: string | null;
  requestedAt: string;
  decidedAt: string | null;
}

export interface ResearchTitleReviewProgress {
  phase: string;
  approvals: number;
  required: number;
  remaining: number;
}

export interface ResearchTitleHistoryEntry {
  id: string;
  institutionId: string;
  caseId: string;
  kind: string;
  title: string;
  reason: string | null;
  sourceEventId: string | null;
  actorId: string;
  actorMembershipId: string | null;
  assignmentId: string | null;
  authorizingGrantId: string | null;
  createdAt: string;
}

export interface ResearchCaseTitleView {
  caseId: string;
  caseRevision: number;
  titleState: string;
  currentApprovedTitle: string | null;
  latestProposal: ResearchTitleProposal | null;
  latestAmendment: ResearchTitleAmendment | null;
  pendingAmendmentId: string | null;
  proposalReview: ResearchTitleReviewProgress | null;
  amendmentReview: ResearchTitleReviewProgress | null;
  availableActions: string[];
  history: ResearchTitleHistoryEntry[];
  historyPage: {
    count: number;
    hasNextPage: boolean;
    nextCursor: string | null;
  };
}

export interface ProposeResearchTitleInput {
  expectedRevision: number;
  title: string;
}

export interface DecideResearchTitleInput {
  expectedRevision: number;
}

export interface RequestResearchTitleChangesInput extends DecideResearchTitleInput {
  comment: string;
}

export interface ResearchTitleHistoryPage {
  items: ResearchTitleHistoryEntry[];
  page: {
    count: number;
    hasNextPage: boolean;
    nextCursor: string | null;
  };
}

interface ValidationDto {
  id: string;
  caseId: string;
  submissionId: string;
  versionId: string;
  versionNumber: number;
  studentName: string;
  title: string;
  filename: string;
  status: string;
  revision: number;
  caseRevision: number;
  receivedAt: string;
  dueAt: string | null;
  reason: string | null;
  availableActions: string[];
}

interface ValidationPage {
  items: ValidationDto[];
  page: { count: number; hasNextPage: boolean; nextCursor: string | null };
}

export interface GraduateSchoolSubmissionValidation extends SubmissionValidation {
  submissionId: string;
  processingRevision: number;
  caseRevision: number;
  availableActions: string[];
}

const validationStatus = (value: string): ValidationStatus =>
  value === 'validated' ? 'Validated' : value === 'returned' || value === 'flagged' ? 'Blocked' : 'New';

const toValidation = (item: ValidationDto): GraduateSchoolSubmissionValidation => ({
  caseId: item.caseId,
  submissionId: item.submissionId,
  student: item.studentName,
  thesisVersion: `Final Thesis v${item.versionNumber}`,
  submitted: `Submitted ${new Date(item.receivedAt).toLocaleDateString()}`,
  status: validationStatus(item.status),
  fileName: item.filename,
  fileSize: '—',
  fileChecks: item.reason ?? 'PDF reserved and attached to the immutable submission.',
  checklist: [],
  blockReason: item.reason ?? undefined,
  processingRevision: item.revision,
  caseRevision: item.caseRevision,
  availableActions: item.availableActions,
});

export async function listSubmissionValidations(): Promise<GraduateSchoolSubmissionValidation[]> {
  if (APP_CONFIG.useMocks) return getGraduateSchoolWorkflow().validations.map((item) => ({
    ...item, submissionId: item.caseId, processingRevision: 1, caseRevision: 1,
    availableActions: item.status === 'Validated' ? [] : ['validate', 'return'],
  }));
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace to view submission validation.');
  const items: ValidationDto[] = [];
  let cursor: string | undefined;
  for (;;) {
    const page = await gale<ValidationPage>(ENDPOINTS.examination.graduateSchool.submissionValidation, {
      institutionId, query: { limit: 100, cursor },
    });
    items.push(...page.items);
    if (!page.page.hasNextPage || !page.page.nextCursor) break;
    cursor = page.page.nextCursor;
  }
  return items.map(toValidation);
}

export async function getSubmissionValidation(caseId: string): Promise<GraduateSchoolSubmissionValidation> {
  const item = (await listSubmissionValidations()).find((record) => record.caseId === caseId);
  if (!item) throw new Error('Submission validation not found or unavailable.');
  if (APP_CONFIG.useMocks) return item;
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace to inspect submission validation.');
  const detail = await gale<ValidationDto & { reports: { id: string; decision: string; comments: string; createdAt: string }[]; history: { id: string; action: string; reason: string | null; createdAt: string }[] }>(
    ENDPOINTS.examination.graduateSchool.submissionValidationDetail(item.submissionId), { institutionId },
  );
  return { ...toValidation(detail), fileChecks: detail.reports.map((report) => `${report.decision}: ${report.comments}`).join(' · ') || item.fileChecks };
}

export async function validateGraduateSchoolSubmission(item: GraduateSchoolSubmissionValidation): Promise<void> {
  if (APP_CONFIG.useMocks) return;
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace before validating the submission.');
  await withSubmissionIdempotency(`validate:${item.submissionId}`, (idempotencyKey) => gale(ENDPOINTS.examination.graduateSchool.validateSubmission(item.submissionId), {
    method: 'POST', institutionId, idempotencyKey,
    body: { expectedCaseRevision: item.caseRevision, expectedProcessingRevision: item.processingRevision },
  }));
}

export async function returnGraduateSchoolSubmission(item: GraduateSchoolSubmissionValidation, reason: string): Promise<void> {
  if (APP_CONFIG.useMocks) return;
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace before returning the submission.');
  await withSubmissionIdempotency(`return:${item.submissionId}:${reason.trim()}`, (idempotencyKey) => gale(ENDPOINTS.examination.graduateSchool.returnSubmission(item.submissionId), {
    method: 'POST', institutionId, idempotencyKey,
    body: { expectedCaseRevision: item.caseRevision, expectedProcessingRevision: item.processingRevision, action: 'return', reason: reason.trim() },
  }));
}

const withSubmissionIdempotency = async (command: string, send: (key: string) => Promise<unknown>): Promise<void> => {
  const storageKey = `gale:graduate-school:validation:${command}`;
  const key = sessionStorage.getItem(storageKey) ?? crypto.randomUUID();
  sessionStorage.setItem(storageKey, key);
  try {
    await send(key);
    sessionStorage.removeItem(storageKey);
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) sessionStorage.removeItem(storageKey);
    throw error;
  }
};


export async function createResearchCase(
  input: CreateResearchCaseInput,
  idempotencyKey: string,
): Promise<CreatedResearchCase> {
  const institutionId = await resolveInstitutionId();

  if (!institutionId) {
    throw new Error('Select an institution workspace before creating a research case.');
  }

  return gale<CreatedResearchCase>(ENDPOINTS.lifecycle.cases.create, {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: input,
  });
}


export async function getResearchCase(caseId: string): Promise<ResearchCaseDetail> {
  if (APP_CONFIG.useMocks) {
    const item = getGraduateSchoolWorkflow().cases.find((researchCase) => researchCase.id === caseId);
    if (!item) throw new Error('Research case not found or unavailable.');

    const attention = {
      Normal: 'normal',
      'Due soon': 'due_soon',
      Overdue: 'overdue',
      'Manual attention': 'action_required',
      'Action required': 'action_required',
    }[item.attention];

    return {
      id: item.id,
      institutionId: 'mock-institution',
      enrolmentId: '',
      programmeId: '',
      currentStage: item.stage,
      actionOwner: item.owner,
      nextAction: item.nextAction,
      attention,
      revision: 1,
      createdAt: '',
      updatedAt: '',
      titleState: item.title ? 'approved' : 'pending',
      currentApprovedTitle: item.title || null,
    };
  }

  const institutionId = await resolveInstitutionId();

  if (!institutionId) {
    throw new Error('Select an institution workspace before opening a research case.');
  }

  return gale<ResearchCaseDetail>(ENDPOINTS.lifecycle.cases.detail(caseId), {
    institutionId,
  });
}


export async function getResearchCaseTimeline(
  caseId: string,
  cursor?: string,
): Promise<ResearchCaseTimelinePage> {
  if (APP_CONFIG.useMocks) {
    const exists = getGraduateSchoolWorkflow().cases.some((researchCase) => researchCase.id === caseId);
    if (!exists) throw new Error('Research case not found or unavailable.');

    const events = [
      ['2026-11-06T09:00:00.000Z', 'external_report_submitted'],
      ['2026-10-22T09:00:00.000Z', 'external_assignment_accepted'],
      ['2026-10-18T09:00:00.000Z', 'thesis_dispatched'],
      ['2026-10-16T09:00:00.000Z', 'submission_validated'],
      ['2026-10-10T09:00:00.000Z', 'internal_clearance_reached'],
    ] as const;

    const items: ResearchCaseTimelineItem[] = events.map(([createdAt, action], index) => ({
      id: `mock-${caseId}-timeline-${index + 1}`,
      source: 'case',
      resourceId: caseId,
      action,
      actorId: 'mock-graduate-school',
      actorRole: 'graduate_school',
      reason: null,
      createdAt,
    }));

    return {
      items,
      hasMore: false,
      nextCursor: null,
      page: { count: items.length, hasNextPage: false, nextCursor: null },
    };
  }

  const institutionId = await resolveInstitutionId();

  if (!institutionId) {
    throw new Error('Select an institution workspace before opening this timeline.');
  }

  return gale<ResearchCaseTimelinePage>(
    ENDPOINTS.lifecycle.cases.timeline(caseId),
    {
      institutionId,
      query: {
        limit: 100,
        cursor,
      },
    },
  );
}

export async function getResearchCaseTitle(caseId: string): Promise<ResearchCaseTitleView> {
  if (APP_CONFIG.useMocks) {
    const item = getGraduateSchoolWorkflow().cases.find((researchCase) => researchCase.id === caseId);
    if (!item) throw new Error('Research case not found or unavailable.');

    return {
      caseId,
      caseRevision: 1,
      titleState: item.title ? 'approved' : 'pending',
      currentApprovedTitle: item.title || null,
      latestProposal: null,
      latestAmendment: null,
      pendingAmendmentId: null,
      proposalReview: null,
      amendmentReview: null,
      availableActions: [],
      history: [],
      historyPage: { count: 0, hasNextPage: false, nextCursor: null },
    };
  }

  const institutionId = await resolveInstitutionId();

  if (!institutionId) {
    throw new Error('Select an institution workspace before opening this title.');
  }

  return gale<ResearchCaseTitleView>(ENDPOINTS.lifecycle.cases.title(caseId), {
    institutionId,
  });
}

const requireInstitution = async (): Promise<string> => {
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace before updating a research title.');
  return institutionId;
};

/** Submit a student title proposal. expectedRevision comes from GET /title. */
export async function proposeResearchTitle(
  caseId: string,
  input: ProposeResearchTitleInput,
  idempotencyKey: string,
): Promise<ResearchCaseTitleView> {
  if (APP_CONFIG.useMocks) throw new Error('Title proposal writes require the GradFlow backend.');
  return gale<ResearchCaseTitleView>(ENDPOINTS.lifecycle.cases.titleProposals(caseId), {
    method: 'POST',
    institutionId: await requireInstitution(),
    idempotencyKey,
    body: input,
  });
}

/** Approve the latest open proposal as an eligible current supervisor. */
export async function approveResearchTitleProposal(
  caseId: string,
  proposalId: string,
  input: DecideResearchTitleInput,
  idempotencyKey: string,
): Promise<ResearchCaseTitleView> {
  if (APP_CONFIG.useMocks) throw new Error('Title proposal decisions require the GradFlow backend.');
  return gale<ResearchCaseTitleView>(ENDPOINTS.lifecycle.cases.approveTitleProposal(caseId, proposalId), {
    method: 'POST',
    institutionId: await requireInstitution(),
    idempotencyKey,
    body: input,
  });
}

/** Return the latest open proposal with required supervisor feedback. */
export async function requestResearchTitleChanges(
  caseId: string,
  proposalId: string,
  input: RequestResearchTitleChangesInput,
  idempotencyKey: string,
): Promise<ResearchCaseTitleView> {
  if (APP_CONFIG.useMocks) throw new Error('Title proposal decisions require the GradFlow backend.');
  return gale<ResearchCaseTitleView>(ENDPOINTS.lifecycle.cases.requestTitleChanges(caseId, proposalId), {
    method: 'POST',
    institutionId: await requireInstitution(),
    idempotencyKey,
    body: input,
  });
}

export async function listResearchTitleHistory(
  caseId: string,
  cursor?: string,
  limit = 25,
): Promise<ResearchTitleHistoryPage> {
  if (APP_CONFIG.useMocks) {
    const title = await getResearchCaseTitle(caseId);
    return {
      items: title.history,
      page: title.historyPage,
    };
  }

  const institutionId = await resolveInstitutionId();

  if (!institutionId) {
    throw new Error('Select an institution workspace before opening title history.');
  }

  return gale<ResearchTitleHistoryPage>(ENDPOINTS.lifecycle.cases.titleHistory(caseId), {
    institutionId,
    query: { limit, cursor },
  });
}
