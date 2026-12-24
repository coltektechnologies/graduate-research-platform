import { dataChanges, MOCK_NOW, mockMutation, mockQuery, MockRequestError } from '@/mocks';
import { ApiError, ENDPOINTS, gale, resolveInstitutionId } from '@/shared/api';
import { APP_CONFIG } from '@/shared/config/app';
import { clearancesTable, correctionCyclesTable, repositoryRecordsTable, researchCasesTable, reviewsTable } from '@/mocks/lifecycle';
import {
  isStudentOf,
  requireStudentCase,
  requireStudentCycle,
  saveCorrectionProgress,
  saveWorkingDraft,
  submissionBlocker,
  submitCorrectedVersion,
  submitThesis,
  submitTitle,
  type CorrectionProgress,
  type TitleInput,
} from '@/mocks/lifecycle/workflow';
import type { CorrectionCycle, GraduateSchoolReceipt, ResearchCase, Review, StoredFile, SubmissionKind, ThesisVersion, TitleEntry } from '@/shared/types/lifecycle';
import type { SessionUser } from '@/shared/types/platform';
import { caseTitle } from '@/shared/utils/lifecycle';
import type { StudentCaseDetail, StudentCaseListItem, StudentReviewDetail, StudentReviewRow } from '@/features/lifecycle/students/types';

/* Student case listing uses Gale when backend mode is enabled; other workspace operations still use mocks. */

export const subscribeToStudentWorkspace = dataChanges.subscribe;

/** Reference date for relative labels such as "Due in 2 days". */
export const studentNow = (): Date => MOCK_NOW;

/** Removes internal-only activity before data reaches the student. */
const forStudent = (researchCase: ResearchCase): ResearchCase => ({
  ...researchCase,
  activity: researchCase.activity.filter((item) => item.studentVisible),
});

/** A review is shown to the student once it is decided, or while its version is still under review. */
const visibleReviews = (researchCase: ResearchCase): Review[] =>
  reviewsTable
    .list()
    .filter((review) => review.caseId === researchCase.id && review.kind === 'thesis')
    .filter((review) => review.status !== 'pending' || researchCase.versions.find((item) => item.id === review.subjectId)?.status === 'internal_review')
    .map((review) => (review.status === 'pending' ? { ...review, comment: null, attachment: null } : review));

interface ResearchCaseListDto {
  id: string;
  studentProfileId?: string;
  studentName?: string;
  currentStage: string;
  actionOwner: string;
  nextAction: string;
  attention: string;
  currentApprovedTitle: string | null;
  titleState: string;
  programmeId: string;
  cohortYear: number;
  updatedAt: string;
}

interface ResearchCaseListPage {
  items: ResearchCaseListDto[];
  page: { count: number; hasNextPage: boolean; nextCursor: string | null };
}

const stageFromApi = (stage: string, titleState: string): StudentCaseListItem['stage'] => {
  if (['pending', 'proposed', 'changes_requested', 'amendment_pending'].includes(titleState)) return 'title_approval';
  if (stage === 'internal_review') return 'internal_review';
  if (['corrections_active', 'correction_internal_verification', 'correction_cleared', 'post_defense_corrections'].includes(stage)) return 'corrections';
  if (['eligible_for_defense', 'defense_scheduled', 'defense_completed', 're_defense_required', 'defense_failed'].includes(stage)) return 'defense';
  if (stage === 'closed') return 'completed';
  if (['ready_for_graduate_school', 'graduate_school_processing', 'awaiting_external_dispatch', 'external_invitation_pending', 'external_review_active', 'external_report_received'].includes(stage)) return 'external_review';
  return 'research_active';
};

const toStudentCaseListItem = (item: ResearchCaseListDto): StudentCaseListItem => ({
  id: item.id,
  title: item.currentApprovedTitle ?? 'Research title pending',
  programme: item.programmeId,
  academicYear: String(item.cohortYear),
  status: item.currentStage === 'closed' ? 'completed' : 'active',
  stage: stageFromApi(item.currentStage, item.titleState),
  actionOwner: item.actionOwner,
  nextAction: item.nextAction,
  completedAt: item.currentStage === 'closed' ? item.updatedAt : null,
});

interface BackendCaseDetail extends ResearchCaseListDto {
  institutionId: string;
  enrolmentId: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

interface BackendTimelinePage {
  items: { id: string; actorRole: string; action: string; reason: string | null; createdAt: string }[];
  page?: { hasNextPage: boolean; nextCursor: string | null };
}

interface BackendTitleHistoryPage {
  items: { id: string; kind: string; title: string | null; reason: string | null; createdAt: string }[];
  page: { hasNextPage: boolean; nextCursor: string | null };
}

interface BackendSupervisorList {
  current: { academicId: string; responsibility: string; displayName: string; academicTitle: string }[];
}

interface BackendDraftResponse {
  draft: null | { revision: number; submissionType?: string; uploadId?: string | null; attachment: { filename: string; sizeBytes: number; completedAt: string } | null; updatedAt: string };
}

interface BackendSubmissionRow {
  id: string;
  versionId: string;
  versionNumber: number;
  submissionType: string;
  file: { filename: string; sizeBytes: number };
  submittedAt: string;
  review: { status: string; returnFeedback: string | null };
  graduateSchool?: GraduateSchoolReceipt | null;
}

interface BackendCorrectionDetail {
  id: string;
  caseId: string;
  reportId: string | null;
  sourceVersionId: string;
  revision: number;
  status: string;
  route: string;
  items: string[];
  studentDueAt: string | null;
  instructions: string;
  submissions: { versionId: string; submittedAt: string }[];
  history: { action: string; reason: string | null; createdAt: string }[];
}

const toCaseStage = (item: ResearchCaseListDto): ResearchCase['stage'] => {
  if (item.currentStage === 'internal_review') return 'internal_review';
  if (['corrections_active', 'correction_internal_verification', 'correction_cleared', 'post_defense_corrections'].includes(item.currentStage)) return 'corrections';
  if (['ready_for_graduate_school', 'graduate_school_processing', 'awaiting_external_dispatch', 'external_invitation_pending', 'external_review_active', 'external_report_received'].includes(item.currentStage)) return 'external_review';
  if (['eligible_for_defense', 'defense_scheduled', 'defense_completed', 're_defense_required', 'defense_failed'].includes(item.currentStage)) return 'defense';
  if (item.currentStage === 'closed') return 'completed';
  return stageFromApi(item.currentStage, item.titleState);
};

const toStudentVersion = (item: BackendSubmissionRow): ThesisVersion => ({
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
  status: item.review.status === 'approved' || item.review.status === 'cleared' ? 'approved' : item.review.status === 'changes_requested' || item.review.status === 'returned' ? 'changes_requested' : 'internal_review',
  answersCycleId: null,
  submissionId: item.id,
  graduateSchool: item.graduateSchool ?? null,
});

const toStudentCorrection = (item: BackendCorrectionDetail): CorrectionCycle => ({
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
  response: item.instructions,
  correctedVersionId: item.submissions.at(-1)?.versionId ?? null,
  status: item.status === 'cleared' ? 'cleared' : item.status === 'internal_verification' || item.status === 'awaiting_route' ? 'submitted' : 'open',
  verifierId: '',
  returnNotes: item.history.filter((event) => event.reason).map((event) => ({ at: event.createdAt, by: 'Supervisor', note: event.reason ?? '' })),
  version: item.revision,
});

const getAllTitleHistory = async (institutionId: string, caseId: string): Promise<BackendTitleHistoryPage['items']> => {
  const items: BackendTitleHistoryPage['items'] = [];
  let cursor: string | undefined;
  for (;;) {
    const page = await gale<BackendTitleHistoryPage>(ENDPOINTS.lifecycle.cases.titleHistory(caseId), {
      institutionId,
      query: { limit: 100, cursor },
    });
    items.push(...page.items);
    if (!page.page.hasNextPage || !page.page.nextCursor) return items;
    cursor = page.page.nextCursor;
  }
};

const getAllCaseTimeline = async (institutionId: string, caseId: string): Promise<BackendTimelinePage['items']> => {
  const items: BackendTimelinePage['items'] = [];
  let cursor: string | undefined;
  for (;;) {
    const page = await gale<BackendTimelinePage>(ENDPOINTS.lifecycle.cases.timeline(caseId), {
      institutionId,
      query: { limit: 100, cursor },
    });
    items.push(...page.items);
    if (!page.page?.hasNextPage || !page.page.nextCursor) return items;
    cursor = page.page.nextCursor;
  }
};

/** The current student's full mock cases, used by the still mock-backed dashboard. */
export const listMyCases = (user: SessionUser): Promise<ResearchCase[]> =>
  APP_CONFIG.useMocks ? mockQuery(
    () =>
      researchCasesTable
        .list()
        .filter((item) => isStudentOf(user, item))
        .sort((a, b) => (a.status === b.status ? b.academicYear.localeCompare(a.academicYear) : a.status === 'active' ? -1 : 1))
        .map(forStudent),
    { empty: () => [] },
  ) : getBackendStudentCases(user);

const getBackendStudentCases = async (user: SessionUser): Promise<ResearchCase[]> => {
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace to view research cases.');
  const items: ResearchCaseListDto[] = [];
  let cursor: string | undefined;
  let hasNextPage = true;
  while (hasNextPage) {
    const page = await gale<ResearchCaseListPage>(ENDPOINTS.lifecycle.cases.list, {
      institutionId,
      query: { limit: 100, cursor },
    });
    items.push(...page.items);
    hasNextPage = page.page.hasNextPage;
    cursor = page.page.nextCursor ?? undefined;
    if (hasNextPage && !cursor) break;
  }
  return Promise.all(items.map((item) => getBackendStudentCase(user, item.id, item)));
};

/** Current actor-visible case rows for the student case list. */
export const listVisibleResearchCases = async (user: SessionUser): Promise<StudentCaseListItem[]> => {
  if (APP_CONFIG.useMocks) {
    const cases = await listMyCases(user);
    return cases.map((item) => ({
      id: item.id,
      title: caseTitle(item) || 'Research title pending',
      programme: item.programme,
      academicYear: item.academicYear,
      status: item.status,
      stage: item.stage,
      actionOwner: item.actionOwner,
      nextAction: item.nextAction,
      completedAt: item.completedAt,
    }));
  }

  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace to view research cases.');

  const items: ResearchCaseListDto[] = [];
  let cursor: string | undefined;
  let hasNextPage = true;
  while (hasNextPage) {
    const page = await gale<ResearchCaseListPage>(ENDPOINTS.lifecycle.cases.list, {
      institutionId,
      query: { limit: 100, cursor },
    });
    items.push(...page.items);
    hasNextPage = page.page.hasNextPage;
    cursor = page.page.nextCursor ?? undefined;
    if (hasNextPage && !cursor) break;
  }

  return items.map(toStudentCaseListItem).sort((a, b) => {
    if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
    return b.completedAt?.localeCompare(a.completedAt ?? '') ?? 0;
  });
};

export const getMyCase = async (user: SessionUser, caseId: string): Promise<StudentCaseDetail> => {
  if (!APP_CONFIG.useMocks) return getBackendStudentCaseDetail(user, caseId);
  return mockQuery(() => {
    const researchCase = requireStudentCase(user, caseId);
    const title = caseTitle(researchCase);
    return {
      researchCase: forStudent(researchCase),
      reviews: visibleReviews(researchCase),
      cycles: correctionCyclesTable
        .list()
        .filter((cycle) => cycle.caseId === caseId)
        .sort((a, b) => b.number - a.number),
      clearance:
        clearancesTable
          .list()
          .filter((item) => item.caseId === caseId)
          .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))[0] ?? null,
      repositoryRecordId:
        researchCase.status === 'completed' ? (repositoryRecordsTable.list().find((record) => record.title === title && record.author === researchCase.studentName)?.id ?? null) : null,
      submissionBlocker: submissionBlocker(researchCase),
    };
  });
};

const getBackendStudentCase = async (user: SessionUser, caseId: string, summary?: ResearchCaseListDto): Promise<ResearchCase> =>
  (await getBackendStudentCaseDetail(user, caseId, summary)).researchCase;

const getBackendStudentCaseDetail = async (
  user: SessionUser,
  caseId: string,
  suppliedSummary?: ResearchCaseListDto,
): Promise<StudentCaseDetail> => {
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace to open this research case.');
  const [detail, listPage, titleHistory, timeline, supervisors, draftResponse, submissionsPage, correctionPage] = await Promise.all([
    gale<BackendCaseDetail>(ENDPOINTS.lifecycle.cases.detail(caseId), { institutionId }),
    suppliedSummary ? Promise.resolve({ items: [suppliedSummary] }) : gale<ResearchCaseListPage>(ENDPOINTS.lifecycle.cases.list, { institutionId, query: { limit: 100 } }),
    getAllTitleHistory(institutionId, caseId),
    getAllCaseTimeline(institutionId, caseId),
    gale<BackendSupervisorList>(ENDPOINTS.lifecycle.cases.supervisors(caseId), { institutionId }),
    gale<BackendDraftResponse>(ENDPOINTS.lifecycle.cases.workingDraft(caseId), { institutionId }),
    gale<{ items: BackendSubmissionRow[]; total: number; nextCursor: string | null }>(ENDPOINTS.lifecycle.cases.thesisSubmissions(caseId), { institutionId, query: { limit: 100 } }),
    gale<{ items: { id: string }[]; page?: { hasNextPage: boolean; nextCursor: string | null } }>(ENDPOINTS.lifecycle.correctionCycles.list, { institutionId, query: { caseId, limit: 100 } }),
  ]);
  const summary = listPage.items.find((item) => item.id === caseId);
  const corrections = await Promise.all(correctionPage.items.map(({ id }) =>
    gale<BackendCorrectionDetail>(ENDPOINTS.lifecycle.correctionCycles.detail(id), { institutionId }),
  ));
  const versions = submissionsPage.items.map(toStudentVersion);
  const titleEntries: TitleEntry[] = titleHistory.map((event) => ({
    id: event.id,
    title: event.title ?? detail.currentApprovedTitle ?? 'Research title',
    status: event.kind === 'proposal_approved' || event.kind === 'amendment_approved' ? 'approved' : event.kind === 'changes_requested' || event.kind === 'amendment_rejected' ? 'changes_requested' : event.kind === 'amendment_requested' ? 'amendment_requested' : 'submitted',
    at: event.createdAt,
    note: event.kind === 'amendment_requested' ? event.reason ?? '' : '',
    comment: event.reason,
    decidedBy: null,
    decidedAt: event.kind === 'proposal_approved' || event.kind === 'changes_requested' || event.kind === 'amendment_approved' || event.kind === 'amendment_rejected' ? event.createdAt : null,
  }));
  const activity = timeline.map((event) => ({
    id: event.id,
    at: event.createdAt,
    text: `${event.action.replaceAll('_', ' ')}${event.reason ? ` — ${event.reason}` : ''}`,
    actor: event.actorRole === 'student' ? 'student' : event.actorRole === 'supervisor' ? 'supervisor' : event.actorRole === 'hod' ? 'hod' : event.actorRole === 'graduate_school' ? 'graduate_school' : 'system',
    studentVisible: true,
  } as const));
  const researchCase: ResearchCase = {
    id: detail.id,
    studentId: summary?.studentProfileId ?? '',
    studentUserId: null,
    studentName: summary?.studentName ?? user.name,
    programme: detail.programmeId,
    department: '',
    institution: user.context,
    academicYear: String(summary?.cohortYear ?? ''),
    status: detail.currentStage === 'closed' ? 'completed' : 'active',
    stage: toCaseStage(detail),
    attention: detail.attention === 'overdue' || detail.attention === 'due_soon' || detail.attention === 'action_required' ? detail.attention : 'normal',
    actionOwner: detail.actionOwner,
    nextAction: detail.nextAction,
    dueAt: null,
    completedAt: detail.currentStage === 'closed' ? detail.updatedAt : null,
    supervisors: supervisors.current.map((item) => ({
      userId: item.academicId,
      name: item.displayName,
      role: item.responsibility === 'co_supervisor' ? 'co' : item.responsibility === 'committee_member' ? 'committee' : 'primary',
      specialisation: item.academicTitle,
    })),
    titles: titleEntries,
    workingDraft: {
      file: draftResponse.draft?.attachment
        ? {
            name: draftResponse.draft.attachment.filename,
            sizeBytes: draftResponse.draft.attachment.sizeBytes,
            uploadedAt: draftResponse.draft.attachment.completedAt,
            downloadPath: draftResponse.draft.uploadId ? ENDPOINTS.lifecycle.uploads.download(draftResponse.draft.uploadId) : undefined,
          }
        : null,
      savedAt: draftResponse.draft?.updatedAt ?? null,
    },
    versions,
    defense: null,
    externalReport: null,
    activity,
    version: detail.revision,
  };
  const reviews: Review[] = submissionsPage.items.flatMap((item) => {
    if (!item.review.returnFeedback && item.review.status === 'pending') return [];
    return [{
      id: `${item.id}:review`,
      caseId,
      kind: 'thesis',
      subjectId: item.versionId,
      reviewerId: '',
      reviewerName: 'Supervisory committee',
      reviewerRole: 'primary',
      status: item.review.status === 'approved' || item.review.status === 'cleared' ? 'approved' : item.review.status === 'changes_requested' ? 'changes_requested' : 'pending',
      dueAt: '',
      decidedAt: null,
      comment: item.review.returnFeedback,
      attachment: null,
      cycleId: null,
      version: 1,
    }];
  });
  return {
    researchCase,
    reviews,
    cycles: corrections.map(toStudentCorrection),
    clearance: null,
    repositoryRecordId: null,
    submissionBlocker: null,
  };
};

/** Student-visible reviews across every case, newest first. */
export const listMyReviews = async (user: SessionUser): Promise<StudentReviewRow[]> => {
  if (!APP_CONFIG.useMocks) {
    const cases = await getBackendStudentCases(user);
    const institutionId = await resolveInstitutionId();
    if (!institutionId) throw new Error('Select an institution workspace to view thesis reviews.');
    const rows = await Promise.all(cases.flatMap((researchCase) =>
      researchCase.versions.map(async (version) => {
        const page = await gale<{ items: BackendSubmissionRow[] }>(ENDPOINTS.lifecycle.cases.thesisSubmissions(researchCase.id), { institutionId, query: { limit: 100 } });
        const submission = page.items.find((item) => item.versionId === version.id);
        if (!submission) return null;
        const review: Review = {
          id: submission.id,
          caseId: researchCase.id,
          kind: 'thesis',
          subjectId: version.id,
          reviewerId: '',
          reviewerName: 'Supervisory committee',
          reviewerRole: 'primary',
          status: submission.review.status === 'cleared' || submission.review.status === 'approved' ? 'approved' : submission.review.status === 'returned' || submission.review.status === 'changes_requested' ? 'changes_requested' : 'pending',
          dueAt: '',
          decidedAt: null,
          comment: submission.review.returnFeedback,
          attachment: null,
          cycleId: null,
          version: 1,
        };
        return { review, caseId: researchCase.id, version };
      }),
    ));
    return rows.filter((row): row is StudentReviewRow => row !== null).sort((a, b) => b.version.submittedAt.localeCompare(a.version.submittedAt));
  }
  return mockQuery(
    () =>
      researchCasesTable
        .list()
        .filter((item) => isStudentOf(user, item))
        .flatMap((researchCase) =>
          visibleReviews(researchCase).map((review) => ({
            review,
            caseId: researchCase.id,
            version: researchCase.versions.find((item) => item.id === review.subjectId)!,
          })),
        )
        .filter((row) => row.version)
        .sort((a, b) => b.version.submittedAt.localeCompare(a.version.submittedAt) || (b.review.decidedAt ?? '').localeCompare(a.review.decidedAt ?? '')),
    { empty: () => [] },
  );
};

export const getMyReview = async (user: SessionUser, reviewId: string): Promise<StudentReviewDetail> => {
  if (!APP_CONFIG.useMocks) {
    const institutionId = await resolveInstitutionId();
    if (!institutionId) throw new Error('Select an institution workspace to open this review.');
    const submission = await gale<BackendSubmissionRow & { caseId: string }>(ENDPOINTS.lifecycle.thesisSubmissions.detail(reviewId), { institutionId });
    const detail = await getBackendStudentCaseDetail(user, submission.caseId);
    const version = detail.researchCase.versions.find((item) => item.id === submission.versionId);
    const review = detail.reviews.find((item) => item.subjectId === submission.versionId) ?? {
      id: submission.id,
      caseId: submission.caseId,
      kind: 'thesis' as const,
      subjectId: submission.versionId,
      reviewerId: '',
      reviewerName: 'Supervisory committee',
      reviewerRole: 'primary' as const,
      status: submission.review.status === 'cleared' ? 'approved' as const : submission.review.status === 'returned' ? 'changes_requested' as const : 'pending' as const,
      dueAt: '', decidedAt: null, comment: submission.review.returnFeedback, attachment: null, cycleId: null, version: 1,
    };
    if (!version) throw new Error('The submitted thesis version is unavailable.');
    const cycle = detail.cycles.find((item) => item.correctedVersionId === version.id) ?? null;
    return { review, caseId: submission.caseId, version, researchCase: detail.researchCase, cycle };
  }
  return mockQuery(() => {
    const stored = reviewsTable.find(reviewId);
    if (stored?.kind !== 'thesis') throw new MockRequestError('Review not found.');
    const researchCase = requireStudentCase(user, stored.caseId);
    const review = visibleReviews(researchCase).find((item) => item.id === reviewId);
    const version = researchCase.versions.find((item) => item.id === stored.subjectId);
    if (!review || !version) throw new MockRequestError('Review not found.');
    return {
      review,
      caseId: researchCase.id,
      version,
      researchCase: forStudent(researchCase),
      cycle: review.cycleId ? (correctionCyclesTable.find(review.cycleId) ?? null) : null,
    };
  });
};

/* Writes. Each passes the record version the screen loaded so stale saves surface as conflicts. */

const caseVersion = (caseId: string) => () => researchCasesTable.get(caseId).version;
const cycleVersion = (cycleId: string) => () => correctionCyclesTable.get(cycleId).version;

export const proposeTitle = async (
  user: SessionUser,
  caseId: string,
  input: TitleInput,
  expectedVersion: number,
  idempotencyKey?: string,
) => {
  if (!APP_CONFIG.useMocks) {
    const institutionId = await resolveInstitutionId();
    if (!institutionId) throw new Error('Select an institution workspace before submitting a research title.');
    const currentTitle = await gale<{ caseRevision: number; currentApprovedTitle: string | null }>(ENDPOINTS.lifecycle.cases.title(caseId), { institutionId });
    const isAmendment = Boolean(input.note.trim() && currentTitle.currentApprovedTitle);
    return gale<{ caseId: string; caseRevision: number }>(isAmendment ? ENDPOINTS.lifecycle.cases.titleAmendments(caseId) : ENDPOINTS.lifecycle.cases.titleProposals(caseId), {
      method: 'POST',
      institutionId,
      idempotencyKey: idempotencyKey ?? crypto.randomUUID(),
      body: isAmendment
        ? { expectedRevision: currentTitle.caseRevision, title: input.title.trim(), reason: input.note.trim() }
        : { expectedRevision: currentTitle.caseRevision, title: input.title.trim() },
    });
  }
  return mockMutation(() => submitTitle(user, caseId, input), { expectedVersion, currentVersion: caseVersion(caseId) });
};

const uploadStudentPdf = async (institutionId: string, caseId: string, file: StoredFile): Promise<string> => {
  if (!file.sourceFile) throw new Error('Choose the PDF again before uploading it.');
  const reservation = await gale<{ uploadId: string; uploadUrl: string; requiredHeaders: Record<string, string> }>(ENDPOINTS.lifecycle.uploads.reserve, {
    method: 'POST', institutionId,
    body: { caseId, filename: file.name, contentType: 'application/pdf', sizeBytes: file.sizeBytes },
  });
  const uploaded = await fetch(reservation.uploadUrl, { method: 'PUT', headers: reservation.requiredHeaders, body: file.sourceFile });
  if (!uploaded.ok) {
    await gale(ENDPOINTS.lifecycle.uploads.cancel(reservation.uploadId), { method: 'DELETE', institutionId }).catch(() => undefined);
    throw new Error('The PDF upload did not complete. Try again.');
  }
  await gale(ENDPOINTS.lifecycle.uploads.complete(reservation.uploadId), { method: 'POST', institutionId });
  return reservation.uploadId;
};

/**
 * Hands the internally cleared final thesis to the Graduate School. The receipt
 * and the configured processing deadline are recorded once; a retry with the
 * same key returns the same receipt.
 */
export const submitToGraduateSchool = async (_user: SessionUser, caseId: string, submissionId: string): Promise<GraduateSchoolReceipt> => {
  if (APP_CONFIG.useMocks) throw new Error('Graduate School handoff needs the live backend.');
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace before submitting to the Graduate School.');
  const caseDetail = await gale<BackendCaseDetail>(ENDPOINTS.lifecycle.cases.detail(caseId), { institutionId });
  const keyStore = `gale:gs-handoff:${caseId}:${submissionId}:${caseDetail.revision}`;
  const idempotencyKey = sessionStorage.getItem(keyStore) ?? crypto.randomUUID();
  sessionStorage.setItem(keyStore, idempotencyKey);
  const receipt = await gale<GraduateSchoolReceipt>(ENDPOINTS.lifecycle.cases.graduateSchoolSubmissions(caseId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { submissionId, expectedCaseRevision: caseDetail.revision, confirmHandoff: true },
  });
  sessionStorage.removeItem(keyStore);
  dataChanges.notify();
  return receipt;
};

export const saveDraft = async (user: SessionUser, caseId: string, file: StoredFile | null, expectedVersion: number, submissionType?: 'DRAFT_THESIS' | 'FINAL_THESIS') => {
  if (APP_CONFIG.useMocks) return mockMutation(() => saveWorkingDraft(user, caseId, file), { expectedVersion, currentVersion: caseVersion(caseId) });
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace before saving this draft.');
  const current = await gale<BackendDraftResponse>(ENDPOINTS.lifecycle.cases.workingDraft(caseId), { institutionId });
  const uploadId = file ? await uploadStudentPdf(institutionId, caseId, file) : null;
  return gale<BackendDraftResponse>(ENDPOINTS.lifecycle.cases.workingDraft(caseId), {
    method: 'PUT', institutionId,
    body: { expectedRevision: current.draft?.revision ?? null, submissionType: submissionType ?? current.draft?.submissionType ?? 'DRAFT_THESIS', uploadId },
  });
};

export const submitFormalThesis = async (user: SessionUser, caseId: string, kind: SubmissionKind, file: StoredFile, expectedVersion: number) => {
  if (APP_CONFIG.useMocks) return mockMutation(() => submitThesis(user, caseId, kind, file), { expectedVersion, currentVersion: caseVersion(caseId) });
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace before submitting this thesis.');
  const fingerprint = `${file.name}:${file.sizeBytes}:${file.sourceFile?.lastModified ?? 0}`;
  const keyStore = `gale:thesis-submit:${caseId}:${kind}:${file.name}:${file.sizeBytes}:${file.sourceFile?.lastModified ?? 0}`;
  const pending = sessionStorage.getItem(keyStore)?.split('|');
  if (pending?.length === 4 && pending[0] && pending[1] === fingerprint) {
    const expectedCaseRevision = Number(pending[2]);
    const expectedDraftRevision = Number(pending[3]);
    if (Number.isSafeInteger(expectedCaseRevision) && Number.isSafeInteger(expectedDraftRevision)) {
      try {
        await gale(ENDPOINTS.lifecycle.cases.thesisSubmissions(caseId), {
          method: 'POST', institutionId, idempotencyKey: pending[0],
          body: { expectedCaseRevision, expectedDraftRevision, confirmImmutable: true },
        });
        sessionStorage.removeItem(keyStore);
        return (await getBackendStudentCaseDetail(user, caseId)).researchCase;
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) sessionStorage.removeItem(keyStore);
        throw error;
      }
    }
    sessionStorage.removeItem(keyStore);
  }
  const [caseDetail, currentDraft] = await Promise.all([
    gale<BackendCaseDetail>(ENDPOINTS.lifecycle.cases.detail(caseId), { institutionId }),
    gale<BackendDraftResponse>(ENDPOINTS.lifecycle.cases.workingDraft(caseId), { institutionId }),
  ]);
  const uploadId = await uploadStudentPdf(institutionId, caseId, file);
  const updatedDraft = await gale<BackendDraftResponse>(ENDPOINTS.lifecycle.cases.workingDraft(caseId), {
    method: 'PUT', institutionId,
    body: { expectedRevision: currentDraft.draft?.revision ?? null, submissionType: kind === 'final' ? 'FINAL_THESIS' : 'DRAFT_THESIS', uploadId },
  });
  if (!updatedDraft.draft) throw new Error('The backend did not save the thesis draft.');
  const idempotencyKey = crypto.randomUUID();
  sessionStorage.setItem(keyStore, `${idempotencyKey}|${fingerprint}|${caseDetail.revision}|${updatedDraft.draft.revision}`);
  try {
    await gale(ENDPOINTS.lifecycle.cases.thesisSubmissions(caseId), {
      method: 'POST', institutionId, idempotencyKey,
      body: { expectedCaseRevision: caseDetail.revision, expectedDraftRevision: updatedDraft.draft.revision, confirmImmutable: true },
    });
    sessionStorage.removeItem(keyStore);
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) sessionStorage.removeItem(keyStore);
    throw error;
  }
  return (await getBackendStudentCaseDetail(user, caseId)).researchCase;
};

export const saveCorrections = async (user: SessionUser, cycleId: string, progress: CorrectionProgress, expectedVersion: number) => {
  if (APP_CONFIG.useMocks) return mockMutation(() => saveCorrectionProgress(user, cycleId, progress), { expectedVersion, currentVersion: cycleVersion(cycleId) });
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace before saving corrections.');
  const cycle = await gale<BackendCorrectionDetail>(ENDPOINTS.lifecycle.correctionCycles.detail(cycleId), { institutionId });
  if (progress.workingFile) await saveDraft(user, cycle.caseId, progress.workingFile, expectedVersion, 'FINAL_THESIS');
  // The backend stores correction checklist and response when the immutable corrected version is submitted.
  return cycle;
};

export const submitCorrections = (user: SessionUser, cycleId: string, progress: CorrectionProgress, expectedVersion: number) =>
  APP_CONFIG.useMocks ? mockMutation(
    () => {
      requireStudentCycle(user, cycleId);
      return submitCorrectedVersion(user, cycleId, progress);
    },
    { expectedVersion, currentVersion: cycleVersion(cycleId) },
  ) : submitBackendCorrections(user, cycleId, progress);

const submitBackendCorrections = async (user: SessionUser, cycleId: string, progress: CorrectionProgress) => {
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace before submitting corrections.');
  const fileFingerprint = progress.workingFile
    ? `${progress.workingFile.name}:${progress.workingFile.sizeBytes}:${progress.workingFile.sourceFile?.lastModified ?? 0}`
    : 'saved-draft';
  const keyStore = `gale:correction-submit:${cycleId}:${fileFingerprint}`;
  const pending = sessionStorage.getItem(keyStore)?.split('|');
  if (pending?.length === 5 && pending[0] && pending[1] === fileFingerprint) {
    const expectedRevision = Number(pending[2]);
    const expectedCaseRevision = Number(pending[3]);
    const expectedDraftRevision = Number(pending[4]);
    if ([expectedRevision, expectedCaseRevision, expectedDraftRevision].every(Number.isSafeInteger)) {
      try {
        const result = await gale(ENDPOINTS.lifecycle.correctionCycles.submit(cycleId), {
          method: 'POST', institutionId, idempotencyKey: pending[0],
          body: { expectedRevision, expectedCaseRevision, expectedDraftRevision },
        });
        sessionStorage.removeItem(keyStore);
        return result;
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) sessionStorage.removeItem(keyStore);
        throw error;
      }
    }
    sessionStorage.removeItem(keyStore);
  }
  const cycle = await gale<BackendCorrectionDetail & { caseRevision: number }>(ENDPOINTS.lifecycle.correctionCycles.detail(cycleId), { institutionId });
  const currentDraft = await gale<BackendDraftResponse>(ENDPOINTS.lifecycle.cases.workingDraft(cycle.caseId), { institutionId });
  if (progress.workingFile) await saveDraft(user, cycle.caseId, progress.workingFile, cycle.caseRevision, 'FINAL_THESIS');
  const draft = progress.workingFile
    ? await gale<BackendDraftResponse>(ENDPOINTS.lifecycle.cases.workingDraft(cycle.caseId), { institutionId })
    : currentDraft;
  if (!draft.draft) throw new Error('Attach the corrected thesis PDF before submitting.');
  const idempotencyKey = crypto.randomUUID();
  sessionStorage.setItem(keyStore, `${idempotencyKey}|${fileFingerprint}|${cycle.revision}|${cycle.caseRevision}|${draft.draft.revision}`);
  try {
    const result = await gale(ENDPOINTS.lifecycle.correctionCycles.submit(cycleId), {
      method: 'POST', institutionId, idempotencyKey,
      body: { expectedRevision: cycle.revision, expectedCaseRevision: cycle.caseRevision, expectedDraftRevision: draft.draft.revision },
    });
    sessionStorage.removeItem(keyStore);
    return result;
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) sessionStorage.removeItem(keyStore);
    throw error;
  }
};

export type { CorrectionProgress, TitleInput };
