import { dataChanges } from '@/shared/utils/emitter';
import { ApiError, ENDPOINTS, gale, resolveInstitutionId } from '@/shared/api';
import type { ReviewDecisionInput, VerificationInput } from '@/shared/types/lifecycle';
import type { Attention, ResearchCase, Review, ReviewStatus, ThesisVersion, TitleEntry } from '@/shared/types/lifecycle';
import type { SessionUser } from '@/shared/types/platform';
import type {
  AcademicCaseDetail,
  AcademicCaseRow,
  AcademicDashboard,
  AcademicRole,
  ClearanceContext,
  CorrectionContext,
  ThesisReviewContext,
  TitleReviewContext,
  WorkItem,
} from '@/features/lifecycle/academic-workspace/types';

/*
 * Internal academic workspace API for supervisors, co-supervisors, committee members
 * and Heads of Department, on the Gale backend. Head of Department clearance waits
 * for its backend API.
 */

export const subscribeToAcademicWorkspace = dataChanges.subscribe;

/** Reference date for "due tomorrow" style labels. */
export const academicNow = (): Date => new Date();

interface BackendCaseRow {
  id: string;
  currentStage: string;
  actionOwner: string;
  nextAction: string;
  attention: string;
  currentApprovedTitle: string | null;
  titleState: string;
  programmeId: string;
  cohortYear: number;
  studentProfileId?: string;
  studentName?: string;
  updatedAt: string;
}

interface BackendCaseListPage {
  items: BackendCaseRow[];
  page: { count: number; hasNextPage: boolean; nextCursor: string | null };
}

interface BackendReviewRow {
  kind?: string;
  id: string;
  revision: number;
  caseId: string;
  versionId?: string;
  versionNumber?: number;
  submissionType?: string;
  title?: string;
  status: string;
  dueAt: string | null;
  attention: string | null;
  responsibility?: string;
}

interface BackendSubmission {
  id: string;
  versionId: string;
  versionNumber: number;
  cycleNumber: number;
  submissionType: string;
  file: { filename: string; sizeBytes: number };
  submittedAt: string;
  review: { status: string; returnFeedback: string | null };
}

interface BackendReviewWorkspace extends BackendReviewRow {
  submissionId: string;
  caseRevision: number;
  filename: string;
  submittedAt: string;
  draft: { comments: string; revision: number | null } | null;
  report: { id: string; comments: string } | null;
  reports?: { id: string; decision: string; comments: string; createdAt: string }[];
}

interface BackendCorrection {
  id: string;
  caseId: string;
  reportId: string | null;
  sourceVersionId: string;
  revision: number;
  caseRevision: number;
  status: string;
  route: string;
  instructions: string;
  items: string[];
  studentDueAt: string | null;
  submissions: { versionId: string; versionNumber: number; submittedAt: string }[];
  verifications: { id: string; submissionId: string; status: string; reason: string | null }[];
  history: { action: string; reason: string | null; createdAt: string }[];
  availableActions: string[];
}

interface BackendPage<T> {
  items: T[];
  page?: { count: number; hasNextPage: boolean; nextCursor: string | null };
  total?: number;
  nextCursor?: string | null;
}

const stageFromBackend = (stage: string): ResearchCase['stage'] => {
  if (['internal_review'].includes(stage)) return 'internal_review';
  if (['corrections_active', 'correction_internal_verification', 'correction_cleared', 'post_defense_corrections'].includes(stage)) return 'corrections';
  if (['ready_for_graduate_school', 'graduate_school_processing', 'awaiting_external_dispatch', 'external_invitation_pending', 'external_review_active', 'external_report_received'].includes(stage)) return 'external_review';
  if (['eligible_for_defense', 'defense_scheduled', 'defense_completed', 're_defense_required', 'defense_failed'].includes(stage)) return 'defense';
  if (stage === 'closed') return 'completed';
  return 'research_active';
};

const attentionFromBackend = (value: string | null | undefined): Attention =>
  value === 'overdue' || value === 'due_soon' || value === 'action_required' ? value : 'normal';

const toAcademicCase = (item: BackendCaseRow): ResearchCase => {
  const stage = stageFromBackend(item.currentStage);
  const title = item.currentApprovedTitle;
  return {
    id: item.id,
    studentId: item.studentProfileId ?? '',
    studentUserId: null,
    studentName: item.studentName ?? 'Student',
    programme: item.programmeId,
    department: '',
    institution: '',
    academicYear: String(item.cohortYear),
    status: stage === 'completed' ? 'completed' : 'active',
    stage,
    attention: attentionFromBackend(item.attention),
    actionOwner: item.actionOwner,
    nextAction: item.nextAction,
    dueAt: null,
    completedAt: stage === 'completed' ? item.updatedAt : null,
    supervisors: [],
    titles: title ? [{ id: `title:${item.id}`, title, status: 'approved', at: item.updatedAt, note: '', comment: null, decidedBy: null, decidedAt: item.updatedAt }] : [],
    workingDraft: { file: null, savedAt: null },
    versions: [],
    defense: null,
    externalReport: null,
    activity: [],
    version: 1,
  };
};

const getInstitution = async (): Promise<string> => {
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace before opening academic work.');
  return institutionId;
};

const withStableIdempotency = async <T>(operation: string, send: (key: string) => Promise<T>): Promise<T> => {
  const storageKey = `gale:academic:${operation}`;
  const key = sessionStorage.getItem(storageKey) ?? crypto.randomUUID();
  sessionStorage.setItem(storageKey, key);
  try {
    const result = await send(key);
    sessionStorage.removeItem(storageKey);
    return result;
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) sessionStorage.removeItem(storageKey);
    throw error;
  }
};

const listBackendCases = async (): Promise<BackendCaseRow[]> => {
  const institutionId = await getInstitution();
  const result: BackendCaseRow[] = [];
  let cursor: string | undefined;
  let hasNextPage = true;
  while (hasNextPage) {
    const page = await gale<BackendCaseListPage>(ENDPOINTS.lifecycle.cases.list, {
      institutionId,
      query: { limit: 100, cursor },
    });
    result.push(...page.items);
    hasNextPage = page.page.hasNextPage;
    cursor = page.page.nextCursor ?? undefined;
    if (hasNextPage && !cursor) break;
  }
  return result;
};

const reviewStatus = (value: string): ReviewStatus =>
  value === 'approved' || value === 'cleared' ? 'approved' : value === 'changes_requested' || value === 'returned' ? 'changes_requested' : 'pending';

const reviewerRole = (value: string | undefined): Review['reviewerRole'] =>
  value === 'co_supervisor' ? 'co' : value === 'committee_member' ? 'committee' : 'primary';

const toVersion = (item: BackendSubmission): ThesisVersion => ({
  id: item.versionId,
  kind: item.submissionType === 'FINAL_THESIS' ? 'final' : 'draft',
  number: item.versionNumber,
  file: {
    name: item.file.filename,
    sizeBytes: item.file.sizeBytes,
    uploadedAt: item.submittedAt,
    downloadPath: ENDPOINTS.lifecycle.thesisVersions.download(item.versionId),
  },
  submittedAt: item.submittedAt,
  status: reviewStatus(item.review.status) === 'approved' ? 'approved' : reviewStatus(item.review.status) === 'changes_requested' ? 'changes_requested' : 'internal_review',
  answersCycleId: null,
});

const toReview = (item: BackendReviewRow, user: SessionUser, report?: BackendReviewWorkspace['report'], reports: BackendReviewWorkspace['reports'] = []): Review => ({
  id: item.id,
  caseId: item.caseId,
  kind: item.kind === 'title' || item.kind === 'title_review' ? 'title' : 'thesis',
  subjectId: item.versionId ?? item.id,
  reviewerId: user.id,
  reviewerName: user.name,
  reviewerRole: reviewerRole(item.responsibility),
  status: reviewStatus(item.status),
  dueAt: item.dueAt ?? '',
  decidedAt: reports.at(-1)?.createdAt ?? null,
  comment: report?.comments ?? reports.at(-1)?.comments ?? null,
  attachment: null,
  cycleId: null,
  version: 1,
});

const toCorrection = (item: BackendCorrection): CorrectionContext['cycle'] => ({
  id: item.id,
  caseId: item.caseId,
  number: Math.max(1, item.submissions.length + 1),
  source: item.reportId ? 'external' : 'internal',
  route: item.route === 'external_rereview' ? 'external_rereview' : 'internal_verification',
  sourceVersionId: item.sourceVersionId,
  requestedAt: item.history[0]?.createdAt ?? '',
  dueAt: item.studentDueAt ?? '',
  requirements: item.items.map((label, index) => ({ id: `${item.id}:${index}`, label, addressed: item.status !== 'student_work', verified: item.status === 'cleared' })),
  workingFile: null,
  response: '',
  correctedVersionId: item.submissions.at(-1)?.versionId ?? null,
  status: item.status === 'cleared' ? 'cleared' : item.status === 'internal_verification' || item.status === 'awaiting_route' ? 'submitted' : 'open',
  verifierId: '',
  returnNotes: item.history.filter((event) => event.reason).map((event) => ({ at: event.createdAt, by: 'Supervisor', note: event.reason ?? '' })),
  version: item.revision,
});

/* ------------------------------------------------------------------ reads */

/** Students and cases the caller supervises, or oversees as Head of Department. */
export const listAcademicCases = async (user: SessionUser): Promise<AcademicCaseRow[]> => {
  const role: AcademicRole = user.role === 'HOD' ? 'hod' : 'primary';
    const items = await listBackendCases();
    return Promise.all(items.map(async (item) => {
      const researchCase = toAcademicCase(item);
      let latestVersion: ThesisVersion | null = null;
      try {
        const submissions = await gale<{ items: BackendSubmission[] }>(ENDPOINTS.lifecycle.cases.thesisSubmissions(item.id), {
          institutionId: await getInstitution(),
          query: { limit: 100 },
        });
        latestVersion = submissions.items.map(toVersion).sort((a, b) => b.number - a.number)[0] ?? null;
      } catch {
        latestVersion = null;
      }
      return {
        researchCase,
        role,
        currentVersion: latestVersion,
        attention: attentionFromBackend(item.attention),
        dueAt: null,
        work: [],
      };
    }));
};

/** Everything waiting for the caller, most urgent first. */
export const listWork = async (_user: SessionUser): Promise<WorkItem[]> => {
  const institutionId = await getInstitution();
    const [reviews, verifications, cases] = await Promise.all([
      gale<BackendPage<BackendReviewRow>>(ENDPOINTS.lifecycle.reviews.list, { institutionId, query: { limit: 100 } }),
      gale<BackendPage<{ id: string; caseId: string; cycleId: string; title: string; status: string; createdAt: string }>>(ENDPOINTS.lifecycle.correctionVerifications.list, { institutionId, query: { limit: 100 } }),
      listBackendCases(),
    ]);
    const byId = new Map(cases.map((item) => [item.id, item]));
    const work: WorkItem[] = [];
    for (const review of reviews.items) {
      const row = byId.get(review.caseId);
      if (!row || review.kind !== 'internal_review' || review.status !== 'pending') continue;
      work.push({
        id: `thesis:${review.id}`,
        kind: 'thesis',
        targetId: review.id,
        caseId: review.caseId,
        studentId: row.studentProfileId ?? '',
        studentName: row.studentName ?? 'Student',
        programme: row.programmeId,
        label: review.title ?? `Thesis v${review.versionNumber ?? 1}`,
        dueAt: review.dueAt,
        attention: attentionFromBackend(review.attention),
      });
    }
    const titleViews = await Promise.all(cases.map(async (row) => {
      try {
        const title = await gale<{
          availableActions: string[];
          latestProposal: { title: string } | null;
          latestAmendment: { proposedTitle: string } | null;
        }>(ENDPOINTS.lifecycle.cases.title(row.id), { institutionId });
        return { row, title };
      } catch {
        return null;
      }
    }));
    for (const result of titleViews) {
      if (!result) continue;
      const { row, title } = result;
      const reviewable = title.availableActions.some((action) =>
        action === 'approve_title_proposal' || action === 'request_title_changes' || action === 'decide_title_amendment',
      );
      if (!reviewable) continue;
      work.push({
        id: `title:${row.id}`,
        kind: 'title',
        targetId: row.id,
        caseId: row.id,
        studentId: row.studentProfileId ?? '',
        studentName: row.studentName ?? 'Student',
        programme: row.programmeId,
        label: title.latestAmendment?.proposedTitle ?? title.latestProposal?.title ?? 'Research title',
        dueAt: null,
        attention: 'action_required',
      });
    }
    for (const verification of verifications.items) {
      const row = byId.get(verification.caseId);
      if (!row || verification.status !== 'pending') continue;
      work.push({
        id: `correction:${verification.id}`,
        kind: 'correction',
        targetId: verification.cycleId,
        caseId: verification.caseId,
        studentId: row.studentProfileId ?? '',
        studentName: row.studentName ?? 'Student',
        programme: row.programmeId,
        label: verification.title,
        dueAt: null,
        attention: 'action_required',
      });
    }
    return work;
};

export const getAcademicDashboard = async (user: SessionUser): Promise<AcademicDashboard> => {
  const [rows, work] = await Promise.all([listAcademicCases(user), listWork(user)]);
    const reviews = work.filter((item) => item.kind === 'thesis' || item.kind === 'title');
    const corrections = work.filter((item) => item.kind === 'correction');
    return {
      scope: user.role === 'HOD' ? 'department' : 'supervision',
      institution: user.context,
      department: null,
      caseCount: rows.length,
      casesNeedingAttention: new Set(work.map((item) => item.caseId)).size,
      pendingReviews: reviews.length,
      reviewsDueSoon: reviews.filter((item) => item.attention === 'due_soon' || item.attention === 'overdue').length,
      corrections: corrections.length,
      correctionsAwaitingVerification: corrections.length,
      pendingClearances: work.filter((item) => item.kind === 'clearance').length,
      clearedRecently: 0,
      work,
      activity: [],
    };
};

export const getAcademicCase = async (user: SessionUser, caseId: string): Promise<AcademicCaseDetail> => {
  const institutionId = await getInstitution();
    const [detail, rows, supervisors, submissions, reviewPage, correctionPage] = await Promise.all([
      gale<{ id: string; institutionId: string; enrolmentId: string; programmeId: string; currentStage: string; actionOwner: string; nextAction: string; attention: string; revision: number; createdAt: string; updatedAt: string; titleState: string; currentApprovedTitle: string | null }>(ENDPOINTS.lifecycle.cases.detail(caseId), { institutionId }),
      listBackendCases(),
      gale<{ caseId: string; current: { id: string; academicId: string; responsibility: string; displayName: string; academicTitle: string }[] }>(ENDPOINTS.lifecycle.cases.supervisors(caseId), { institutionId }),
      gale<{ items: BackendSubmission[]; total: number; nextCursor: string | null }>(ENDPOINTS.lifecycle.cases.thesisSubmissions(caseId), { institutionId, query: { limit: 100 } }),
      gale<BackendPage<BackendReviewRow>>(ENDPOINTS.lifecycle.reviews.list, { institutionId, query: { caseId, limit: 100 } }),
      gale<BackendPage<{ id: string; caseId: string }>>(ENDPOINTS.lifecycle.correctionCycles.list, { institutionId, query: { caseId, limit: 100 } }),
    ]);
    const summary = rows.find((item) => item.id === caseId);
    const base = toAcademicCase({
      id: detail.id,
      currentStage: detail.currentStage,
      actionOwner: detail.actionOwner,
      nextAction: detail.nextAction,
      attention: detail.attention,
      currentApprovedTitle: detail.currentApprovedTitle,
      titleState: detail.titleState,
      programmeId: detail.programmeId,
      cohortYear: summary?.cohortYear ?? 0,
      studentProfileId: summary?.studentProfileId,
      studentName: summary?.studentName,
      updatedAt: detail.updatedAt,
    });
    base.supervisors = supervisors.current.map((item) => ({
      userId: item.academicId,
      name: item.displayName,
      role: item.responsibility === 'co_supervisor' ? 'co' : item.responsibility === 'committee_member' ? 'committee' : 'primary',
      specialisation: item.academicTitle,
    }));
    base.version = detail.revision;
    base.versions = submissions.items.map(toVersion);
    const reviewRows = reviewPage.items.filter((item) => item.kind === 'internal_review').map((item) => toReview(item, user));
    const cycles = await Promise.all(correctionPage.items.map(({ id }) =>
      gale<BackendCorrection>(ENDPOINTS.lifecycle.correctionCycles.detail(id), { institutionId }),
    ));
    const mappedCycles = cycles.map(toCorrection);
    const row: AcademicCaseRow = {
      researchCase: base,
      role: user.role === 'HOD' ? 'hod' : (() => {
        const currentAssignment = supervisors.current.find((item) => item.academicId === user.id);
        return currentAssignment?.responsibility === 'co_supervisor' ? 'co' : currentAssignment?.responsibility === 'committee_member' ? 'committee' : 'primary';
      })(),
      currentVersion: base.versions.sort((a, b) => b.number - a.number)[0] ?? null,
      attention: attentionFromBackend(detail.attention),
      dueAt: null,
      work: [],
    };
    return { ...row, reviews: reviewRows, cycles: mappedCycles, clearances: [] };
};

/** The active case for a student, for links that only know the student. */
export const getStudentCaseId = async (_user: SessionUser, studentId: string): Promise<string> => {
  const row = (await listBackendCases()).find((item) => item.studentProfileId === studentId);
    if (!row) throw new Error('No active research case for this student in your context.');
    return row.id;
};

export const getThesisReview = async (user: SessionUser, reviewId: string): Promise<ThesisReviewContext> => {
  const institutionId = await getInstitution();
    const reviewData = await gale<BackendReviewWorkspace>(ENDPOINTS.lifecycle.reviews.detail(reviewId), { institutionId });
    const caseDetail = await getAcademicCase(user, reviewData.caseId);
    const version = caseDetail.researchCase.versions.find((item) => item.id === reviewData.versionId) ?? {
      id: reviewData.versionId ?? reviewData.id,
      kind: reviewData.submissionType === 'FINAL_THESIS' ? 'final' : 'draft',
      number: reviewData.versionNumber ?? 1,
      file: {
        name: reviewData.filename,
        sizeBytes: 0,
        uploadedAt: reviewData.submittedAt,
        downloadPath: reviewData.versionId ? ENDPOINTS.lifecycle.thesisVersions.download(reviewData.versionId) : undefined,
      },
      submittedAt: reviewData.submittedAt,
      status: reviewStatus(reviewData.status) === 'approved' ? 'approved' : reviewStatus(reviewData.status) === 'changes_requested' ? 'changes_requested' : 'internal_review',
      answersCycleId: null,
    } satisfies ThesisVersion;
    const review = toReview(reviewData, user, reviewData.report, reviewData.reports ?? []);
    review.version = reviewData.revision;
    review.comment = reviewData.draft?.comments || review.comment;
    const ordered = [...caseDetail.researchCase.versions].sort((a, b) => a.number - b.number);
    const previousVersion = ordered[ordered.findIndex((item) => item.id === version.id) - 1];
    return {
      review,
      researchCase: caseDetail.researchCase,
      version,
      role: caseDetail.role,
      committee: [review],
      previous: previousVersion ? { version: previousVersion, reviews: [] } : null,
    };
};

export const getTitleReview = async (user: SessionUser, caseId: string): Promise<TitleReviewContext> => {
  const institutionId = await getInstitution();
    const [caseDetail, titleView] = await Promise.all([
      getAcademicCase(user, caseId),
      gale<{
        caseRevision: number;
        latestProposal: { id: string; title: string; status: string; feedback: string | null; submittedAt: string } | null;
        latestAmendment: { id: string; proposedTitle: string; requestReason: string; status: string; decisionReason: string | null; requestedAt: string; decidedAt: string | null } | null;
        availableActions: string[];
      }>(ENDPOINTS.lifecycle.cases.title(caseId), { institutionId }),
    ]);
    const amendment = titleView.latestAmendment?.status === 'pending' && titleView.availableActions.includes('decide_title_amendment') ? titleView.latestAmendment : null;
    const proposal = titleView.latestProposal;
    if (!amendment && !proposal) throw new Error('No research title has been proposed for this case.');
    const status: TitleEntry['status'] = amendment
      ? 'amendment_requested'
      : proposal?.status === 'changes_requested' ? 'changes_requested' : proposal?.status === 'approved' ? 'approved' : 'submitted';
    const entry: TitleEntry = amendment
      ? { id: amendment.id, title: amendment.proposedTitle, status, at: amendment.requestedAt, note: amendment.requestReason, comment: amendment.decisionReason, decidedBy: null, decidedAt: amendment.decidedAt }
      : { id: proposal!.id, title: proposal!.title, status, at: proposal!.submittedAt, note: '', comment: proposal!.feedback, decidedBy: null, decidedAt: status === 'approved' ? proposal!.submittedAt : null };
    const allowed = amendment !== null || titleView.availableActions.some((action) => action.includes('approve_title_proposal') || action.includes('request_title_changes'));
    const review: Review | null = allowed ? {
      id: `backendTitle:${amendment ? 'amendment' : 'proposal'}:${caseId}:${amendment?.id ?? proposal!.id}`,
      caseId,
      kind: 'title',
      subjectId: amendment?.id ?? proposal!.id,
      reviewerId: user.id,
      reviewerName: user.name,
      reviewerRole: 'primary',
      status: 'pending',
      dueAt: '',
      decidedAt: null,
      comment: amendment?.decisionReason ?? proposal?.feedback ?? null,
      attachment: null,
      cycleId: null,
      version: titleView.caseRevision,
    } : null;
    return { researchCase: caseDetail.researchCase, entry, review };
};

export const getCorrection = async (user: SessionUser, cycleId: string): Promise<CorrectionContext> => {
  const institutionId = await getInstitution();
    const cycle = await gale<BackendCorrection>(ENDPOINTS.lifecycle.correctionCycles.detail(cycleId), { institutionId });
    const [caseDetail, assigned] = await Promise.all([
      getAcademicCase(user, cycle.caseId),
      gale<BackendPage<{ id: string; caseId: string; cycleId: string; status: string }>>(ENDPOINTS.lifecycle.correctionVerifications.list, { institutionId, query: { caseId: cycle.caseId, limit: 100 } }),
    ]);
    const mapped = toCorrection(cycle);
    const sourceVersion = caseDetail.researchCase.versions.find((item) => item.id === cycle.sourceVersionId) ?? null;
    const correctedVersionId = cycle.submissions.at(-1)?.versionId;
    const correctedVersion = correctedVersionId ? caseDetail.researchCase.versions.find((item) => item.id === correctedVersionId) ?? null : null;
    return {
      cycle: mapped,
      researchCase: caseDetail.researchCase,
      sourceVersion,
      correctedVersion,
      canVerify: assigned.items.some((item) => item.cycleId === cycleId && item.status === 'pending'),
    };
};

/** Head of Department clearance waits for its backend API, so nothing is read yet. */
export const getClearance = (_user: SessionUser, _caseId: string): Promise<ClearanceContext> =>
  Promise.reject(new Error('Department clearance is not available yet. It opens once the backend supports Head of Department clearance.'));

/* ----------------------------------------------------------------- writes */

/**
 * Saves private review comments before a decision. Students never see a draft.
 * The backend tracks the draft revision; the latest one is read first so a
 * second tab does not overwrite newer comments silently.
 */
export const saveReviewDraft = async (_user: SessionUser, reviewId: string, comments: string): Promise<void> => {
  
  const institutionId = await getInstitution();
  const current = await gale<{ draft: { revision: number | null } | null }>(ENDPOINTS.lifecycle.reviews.detail(reviewId), { institutionId });
  await gale(ENDPOINTS.lifecycle.reviews.draft(reviewId), {
    method: 'POST',
    institutionId,
    body: { expectedRevision: current.draft?.revision ?? null, comments },
  });
  dataChanges.notify();
};

/** Adds an immutable supervisor comment to the open title proposal without approving it. */
export const commentOnTitleProposal = async (_user: SessionUser, caseId: string, comment: string): Promise<void> => {
  
  const institutionId = await getInstitution();
  const view = await gale<{ caseRevision: number; latestProposal: { id: string; status: string } | null }>(ENDPOINTS.lifecycle.cases.title(caseId), {
    institutionId,
  });
  const proposalId = view.latestProposal?.id;
  if (!proposalId) throw new Error('There is no open title proposal to comment on.');
  await withStableIdempotency(`title-comment:${caseId}:${proposalId}:${comment.trim()}`, (idempotencyKey) =>
    gale(ENDPOINTS.lifecycle.cases.titleProposalComments(caseId, proposalId), {
      method: 'POST',
      institutionId,
      idempotencyKey,
      body: { expectedRevision: view.caseRevision, comment: comment.trim() },
    }),
  );
  dataChanges.notify();
};

export const submitThesisDecision = async (_user: SessionUser, reviewId: string, input: ReviewDecisionInput, _expectedVersion: number) => {
  const institutionId = await getInstitution();
    const current = await gale<{ revision: number; caseRevision: number }>(ENDPOINTS.lifecycle.reviews.detail(reviewId), { institutionId });
    const decisionPath = input.decision === 'approved'
      ? ENDPOINTS.lifecycle.reviews.approve(reviewId)
      : ENDPOINTS.lifecycle.reviews.returnForRevision(reviewId);
    return withStableIdempotency(`thesis:${reviewId}:${input.decision}:${input.comment.trim()}`, (idempotencyKey) =>
      gale<{ reportId: string; assignmentId: string; caseId: string }>(decisionPath, {
        method: 'POST',
        institutionId,
        idempotencyKey,
        body: {
          expectedCaseRevision: current.caseRevision,
          expectedAssignmentRevision: current.revision,
          comments: input.comment.trim(),
        },
      }),
    );
};

export const submitTitleDecision = async (_user: SessionUser, reviewId: string, decision: Exclude<ReviewStatus, 'pending'>, comment: string, _expectedVersion: number) => {
  const [, kind, caseId, proposalId] = reviewId.split(':');
    if (!caseId || !proposalId || (kind !== 'proposal' && kind !== 'amendment')) throw new Error('The title proposal could not be identified. Reload the review and try again.');
    const institutionId = await getInstitution();
    const title = await gale<{ caseRevision: number }>(ENDPOINTS.lifecycle.cases.title(caseId), { institutionId });
    if (kind === 'amendment') {
      return withStableIdempotency(`amendment:${proposalId}:${decision}:${comment.trim()}`, (idempotencyKey) =>
        gale(ENDPOINTS.lifecycle.cases.titleAmendmentDecision(caseId, proposalId), {
          method: 'POST', institutionId, idempotencyKey,
          body: decision === 'approved'
            ? { expectedRevision: title.caseRevision, decision: 'approve' }
            : { expectedRevision: title.caseRevision, decision: 'reject', reason: comment.trim() },
        }),
      );
    }
    const path = decision === 'approved'
      ? ENDPOINTS.lifecycle.cases.approveTitleProposal(caseId, proposalId)
      : ENDPOINTS.lifecycle.cases.requestTitleChanges(caseId, proposalId);
    return withStableIdempotency(`title:${proposalId}:${decision}:${comment.trim()}`, (idempotencyKey) =>
      gale<{ caseId: string; caseRevision: number }>(path, {
        method: 'POST',
        institutionId,
        idempotencyKey,
        body: decision === 'approved'
          ? { expectedRevision: title.caseRevision }
          : { expectedRevision: title.caseRevision, comment: comment.trim() },
      }),
    );
};

export const submitVerification = async (_user: SessionUser, cycleId: string, input: VerificationInput, _expectedVersion: number) => {
  const institutionId = await getInstitution();
    const cycle = await gale<BackendCorrection>(ENDPOINTS.lifecycle.correctionCycles.detail(cycleId), { institutionId });
    const assignments = await gale<BackendPage<{ id: string; caseId: string; cycleId: string; status: string }>>(ENDPOINTS.lifecycle.correctionVerifications.list, { institutionId, query: { caseId: cycle.caseId, limit: 100 } });
    const verification = assignments.items.find((item) => item.cycleId === cycleId && item.status === 'pending');
    if (!verification) throw new Error('No correction verification is assigned to the current supervisor.');
    const queue = await gale<BackendPage<BackendReviewRow>>(ENDPOINTS.lifecycle.reviews.list, { institutionId, query: { caseId: cycle.caseId, limit: 100 } });
    const assignmentRevision = queue.items.find((item) => item.kind === 'correction_verification' && item.id === verification.id);
    if (typeof assignmentRevision?.revision !== 'number') throw new Error('The current correction assignment has changed. Reload the review and try again.');
    const reason = input.outcome === 'clear'
      ? [...cycle.items.filter((_, index) => input.verified[`${cycleId}:${index}`]), input.note.trim()].filter(Boolean).join(' · ')
      : input.note.trim();
    const path = input.outcome === 'clear'
      ? ENDPOINTS.lifecycle.correctionVerifications.verify(verification.id)
      : ENDPOINTS.lifecycle.correctionVerifications.requestChanges(verification.id);
    return withStableIdempotency(`verification:${verification.id}:${input.outcome}:${reason}`, (idempotencyKey) =>
      gale<{ id: string; caseId: string }>(path, {
        method: 'POST',
        institutionId,
        idempotencyKey,
        body: { expectedRevision: assignmentRevision.revision, reason },
      }),
    );
};

export const submitClearanceDecision = (_user: SessionUser, _clearanceId: string, _outcome: 'cleared' | 'returned', _remarks: string, _expectedVersion: number) => {
  return Promise.reject(new Error('The GradFlow API has no Head of Department clearance decision endpoint yet.'));
};

export type { ReviewDecisionInput, VerificationInput };

// ------------------------------------------------------------ final thesis sign-off

/** The part of the academic final approval view the Primary Supervisor needs. */
export interface FinalSignoffView {
  caseId: string;
  caseRevision: number;
  stage: string;
  outcomeId: string | null;
  outcomeCategory: string | null;
  versionId: string | null;
  supervisorSignoffId: string | null;
  approvedAt: string | null;
  status: string;
  blockedReasons: string[];
  availableActions: string[];
}

/** GET /research-cases/{caseId}/academic-final-approval. */
export async function getFinalSignoff(caseId: string): Promise<FinalSignoffView> {
  return gale<FinalSignoffView>(ENDPOINTS.examination.academicFinalApproval(caseId), { institutionId: await getInstitution() });
}

/**
 * The Primary Supervisor signs off the exact thesis version and passing defense outcome
 * (action=supervisor_signoff). Graduate School Staff or an Administrator then confirms.
 */
export async function signOffFinalThesis(view: FinalSignoffView, idempotencyKey: string): Promise<FinalSignoffView> {
  const result = await gale<FinalSignoffView>(ENDPOINTS.examination.academicFinalApproval(view.caseId), {
    method: 'POST',
    institutionId: await getInstitution(),
    idempotencyKey,
    body: {
      action: 'supervisor_signoff',
      expectedCaseRevision: view.caseRevision,
      expectedOutcomeId: view.outcomeId,
      expectedVersionId: view.versionId,
    },
  });
  dataChanges.notify();
  return result;
}
