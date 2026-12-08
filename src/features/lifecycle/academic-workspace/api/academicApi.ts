import { dataChanges, institutionsTable, MOCK_NOW, mockMutation, mockQuery, MockRequestError } from '@/mocks';
import { clearancesTable, correctionCyclesTable, researchCasesTable, reviewsTable } from '@/mocks/lifecycle';
import {
  canViewAsAcademic,
  decideClearance,
  decideThesisReview,
  decideTitleReview,
  hodDepartment,
  isHodOf,
  requireAcademicCase,
  requireClearance,
  requireReviewer,
  requireVerifier,
  supervisorRoleOf,
  verifyCorrections,
  type ReviewDecisionInput,
  type VerificationInput,
} from '@/mocks/lifecycle/workflow';
import type { Attention, ResearchCase, ReviewStatus } from '@/shared/types/lifecycle';
import type { SessionUser } from '@/shared/types/platform';
import { attentionForDue, currentVersion, versionLabel } from '@/shared/utils/lifecycle';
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
 * and Heads of Department. Backed by the mock lifecycle store, which enforces every
 * permission, until the backend is ready.
 */

export const subscribeToAcademicWorkspace = dataChanges.subscribe;

/** Reference date for "due tomorrow" style labels. */
export const academicNow = (): Date => MOCK_NOW;

const ATTENTION_RANK: Record<Attention, number> = { overdue: 3, due_soon: 2, action_required: 1, normal: 0 };
const mostUrgent = (levels: Attention[]): Attention => levels.reduce<Attention>((worst, level) => (ATTENTION_RANK[level] > ATTENTION_RANK[worst] ? level : worst), 'normal');

const roleOn = (user: SessionUser, researchCase: ResearchCase): AcademicRole | null =>
  supervisorRoleOf(user, researchCase) ?? (isHodOf(user, researchCase) ? 'hod' : null);

/** Overdue and due-soon work keep their urgency; other decisions are flagged as action required. */
const workAttention = (dueAt: string | null, decision: boolean): Attention => {
  const level = attentionForDue(dueAt, MOCK_NOW);
  return level === 'normal' && decision ? 'action_required' : level;
};

/** Work waiting for the caller on one case. */
const workOn = (user: SessionUser, researchCase: ResearchCase): WorkItem[] => {
  if (researchCase.status !== 'active') return [];
  const base = { caseId: researchCase.id, studentId: researchCase.studentId, studentName: researchCase.studentName, programme: researchCase.programme };
  const items: WorkItem[] = [];

  if (user.role === 'SUPERVISOR') {
    const verifying = correctionCyclesTable.list().filter((cycle) => cycle.caseId === researchCase.id && cycle.verifierId === user.id && cycle.status === 'submitted');
    const verifyingVersions = new Set(verifying.map((cycle) => cycle.correctedVersionId));
    for (const review of reviewsTable.list()) {
      if (review.caseId !== researchCase.id || review.reviewerId !== user.id || review.status !== 'pending') continue;
      if (review.kind === 'title') {
        items.push({ ...base, id: `title:${review.id}`, kind: 'title', targetId: review.id, label: 'Research title', dueAt: review.dueAt, attention: workAttention(review.dueAt, true) });
        continue;
      }
      const version = researchCase.versions.find((item) => item.id === review.subjectId);
      // A corrected version the caller verifies is handled through the correction cycle instead.
      if (version?.status !== 'internal_review' || verifyingVersions.has(version.id)) continue;
      items.push({ ...base, id: `thesis:${review.id}`, kind: 'thesis', targetId: review.id, label: versionLabel(version), dueAt: review.dueAt, attention: workAttention(review.dueAt, false) });
    }
    for (const cycle of verifying) {
      items.push({ ...base, id: `correction:${cycle.id}`, kind: 'correction', targetId: cycle.id, label: `Correction cycle ${cycle.number}`, dueAt: cycle.dueAt, attention: workAttention(cycle.dueAt, true) });
    }
  }

  if (isHodOf(user, researchCase)) {
    for (const clearance of clearancesTable.list()) {
      if (clearance.caseId !== researchCase.id || clearance.status !== 'pending') continue;
      const version = researchCase.versions.find((item) => item.id === clearance.versionId);
      items.push({
        ...base,
        id: `clearance:${clearance.id}`,
        kind: 'clearance',
        targetId: clearance.id,
        label: version ? `${versionLabel(version)} clearance` : 'Department clearance',
        dueAt: researchCase.dueAt,
        attention: workAttention(researchCase.dueAt, true),
      });
    }
  }
  return items;
};

const toRow = (user: SessionUser, researchCase: ResearchCase): AcademicCaseRow | null => {
  const role = roleOn(user, researchCase);
  if (!role) return null;
  const work = workOn(user, researchCase);
  const deadlines = work.map((item) => item.dueAt).filter((due): due is string => Boolean(due)).sort();
  return {
    researchCase,
    role,
    currentVersion: currentVersion(researchCase),
    attention: mostUrgent(work.map((item) => item.attention)),
    dueAt: deadlines[0] ?? null,
    work,
  };
};

const visibleCases = (user: SessionUser): AcademicCaseRow[] =>
  researchCasesTable
    .list()
    .filter((item) => item.status === 'active' && canViewAsAcademic(user, item))
    .map((item) => toRow(user, item))
    .filter((row): row is AcademicCaseRow => row !== null)
    .sort((a, b) => ATTENTION_RANK[b.attention] - ATTENTION_RANK[a.attention] || a.researchCase.studentName.localeCompare(b.researchCase.studentName));

const sortWork = (items: WorkItem[]) =>
  items.sort((a, b) => ATTENTION_RANK[b.attention] - ATTENTION_RANK[a.attention] || (a.dueAt ?? '9').localeCompare(b.dueAt ?? '9'));

/* ------------------------------------------------------------------ reads */

/** Students and cases the caller supervises, or oversees as Head of Department. */
export const listAcademicCases = (user: SessionUser): Promise<AcademicCaseRow[]> => mockQuery(() => visibleCases(user), { empty: () => [] });

/** Everything waiting for the caller, most urgent first. */
export const listWork = (user: SessionUser): Promise<WorkItem[]> =>
  mockQuery(() => sortWork(visibleCases(user).flatMap((row) => row.work)), { empty: () => [] });

export const getAcademicDashboard = (user: SessionUser): Promise<AcademicDashboard> =>
  mockQuery(() => {
    const rows = visibleCases(user);
    const work = sortWork(rows.flatMap((row) => row.work));
    const reviews = work.filter((item) => item.kind === 'thesis' || item.kind === 'title');
    const myCycles = correctionCyclesTable.list().filter((cycle) => cycle.verifierId === user.id && cycle.status !== 'cleared');
    const department = hodDepartment(user);
    const caseIds = new Set(rows.map((row) => row.researchCase.id));
    const cleared = clearancesTable.list().filter((item) => caseIds.has(item.caseId) && item.status === 'cleared');
    return {
      scope: department ? 'department' : 'supervision',
      institution: (user.institutionId ? institutionsTable.find(user.institutionId)?.name : undefined) ?? user.context,
      department,
      caseCount: rows.length,
      casesNeedingAttention: rows.filter((row) => row.work.length > 0).length,
      pendingReviews: reviews.length,
      reviewsDueSoon: reviews.filter((item) => item.attention === 'due_soon' || item.attention === 'overdue').length,
      corrections: myCycles.length,
      correctionsAwaitingVerification: myCycles.filter((cycle) => cycle.status === 'submitted').length,
      pendingClearances: work.filter((item) => item.kind === 'clearance').length,
      clearedRecently: cleared.length,
      work,
      activity: rows
        .flatMap((row) => row.researchCase.activity.map((item) => ({ id: item.id, at: item.at, text: item.text, caseId: row.researchCase.id, studentName: row.researchCase.studentName })))
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 6),
    };
  });

export const getAcademicCase = (user: SessionUser, caseId: string): Promise<AcademicCaseDetail> =>
  mockQuery(() => {
    const researchCase = requireAcademicCase(user, caseId);
    const row = toRow(user, researchCase);
    if (!row) throw new MockRequestError('Research case not found.');
    return {
      ...row,
      reviews: reviewsTable.list().filter((review) => review.caseId === caseId),
      cycles: correctionCyclesTable
        .list()
        .filter((cycle) => cycle.caseId === caseId)
        .sort((a, b) => b.number - a.number),
      clearances: clearancesTable
        .list()
        .filter((item) => item.caseId === caseId)
        .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)),
    };
  });

/** The active case for a student, for links that only know the student. */
export const getStudentCaseId = (user: SessionUser, studentId: string): Promise<string> =>
  mockQuery(() => {
    const match = researchCasesTable.list().find((item) => item.studentId === studentId && item.status === 'active' && canViewAsAcademic(user, item));
    if (!match) throw new MockRequestError('No active research case for this student in your context.');
    return match.id;
  });

export const getThesisReview = (user: SessionUser, reviewId: string): Promise<ThesisReviewContext> =>
  mockQuery(() => {
    const { review, researchCase } = requireReviewer(user, reviewId);
    if (review.kind !== 'thesis') throw new MockRequestError('Review not found.');
    const role = roleOn(user, researchCase);
    const version = researchCase.versions.find((item) => item.id === review.subjectId);
    if (!role || !version) throw new MockRequestError('Review not found.');
    const ordered = [...researchCase.versions].sort((a, b) => a.number - b.number);
    const previousVersion = ordered[ordered.findIndex((item) => item.id === version.id) - 1];
    const thesisReviews = reviewsTable.list().filter((item) => item.kind === 'thesis');
    return {
      review,
      researchCase,
      version,
      role,
      committee: thesisReviews.filter((item) => item.subjectId === version.id),
      previous: previousVersion ? { version: previousVersion, reviews: thesisReviews.filter((item) => item.subjectId === previousVersion.id) } : null,
    };
  });

export const getTitleReview = (user: SessionUser, caseId: string): Promise<TitleReviewContext> =>
  mockQuery(() => {
    const researchCase = requireAcademicCase(user, caseId);
    const entry = researchCase.titles.at(-1);
    if (!entry) throw new MockRequestError('No research title has been proposed for this case.');
    const review = reviewsTable.list().find((item) => item.kind === 'title' && item.subjectId === entry.id && item.reviewerId === user.id && item.status === 'pending') ?? null;
    return { researchCase, entry, review };
  });

export const getCorrection = (user: SessionUser, cycleId: string): Promise<CorrectionContext> =>
  mockQuery(() => {
    const { cycle, researchCase } = requireVerifier(user, cycleId);
    const find = (id: string | null) => (id ? (researchCase.versions.find((item) => item.id === id) ?? null) : null);
    return {
      cycle,
      researchCase,
      sourceVersion: find(cycle.sourceVersionId),
      correctedVersion: find(cycle.correctedVersionId),
      canVerify: cycle.verifierId === user.id && cycle.status === 'submitted' && researchCase.status === 'active',
    };
  });

export const getClearance = (user: SessionUser, caseId: string): Promise<ClearanceContext> =>
  mockQuery(() => {
    const researchCase = requireAcademicCase(user, caseId);
    const history = clearancesTable
      .list()
      .filter((item) => item.caseId === caseId)
      .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
    const clearance = history[0] ?? null;
    const version = clearance ? (researchCase.versions.find((item) => item.id === clearance.versionId) ?? null) : null;
    return {
      researchCase,
      clearance,
      history,
      version,
      committee: version ? reviewsTable.list().filter((item) => item.kind === 'thesis' && item.subjectId === version.id) : [],
      canDecide: clearance?.status === 'pending' && isHodOf(user, researchCase) && researchCase.status === 'active',
    };
  });

/* ----------------------------------------------------------------- writes */

export const submitThesisDecision = (user: SessionUser, reviewId: string, input: ReviewDecisionInput, expectedVersion: number) =>
  mockMutation(() => decideThesisReview(user, reviewId, input), { expectedVersion, currentVersion: () => reviewsTable.get(reviewId).version });

export const submitTitleDecision = (user: SessionUser, reviewId: string, decision: Exclude<ReviewStatus, 'pending'>, comment: string, expectedVersion: number) =>
  mockMutation(() => decideTitleReview(user, reviewId, decision, comment), { expectedVersion, currentVersion: () => reviewsTable.get(reviewId).version });

export const submitVerification = (user: SessionUser, cycleId: string, input: VerificationInput, expectedVersion: number) =>
  mockMutation(() => verifyCorrections(user, cycleId, input), { expectedVersion, currentVersion: () => correctionCyclesTable.get(cycleId).version });

export const submitClearanceDecision = (user: SessionUser, clearanceId: string, outcome: 'cleared' | 'returned', remarks: string, expectedVersion: number) =>
  mockMutation(
    () => {
      requireClearance(user, clearanceId);
      return decideClearance(user, clearanceId, outcome, remarks);
    },
    { expectedVersion, currentVersion: () => clearancesTable.get(clearanceId).version },
  );

export type { ReviewDecisionInput, VerificationInput };
