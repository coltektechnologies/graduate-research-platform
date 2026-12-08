import { dataChanges, MOCK_NOW, mockMutation, mockQuery, MockRequestError } from '@/mocks';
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
import type { ResearchCase, Review, StoredFile, SubmissionKind } from '@/shared/types/lifecycle';
import type { SessionUser } from '@/shared/types/platform';
import { caseTitle } from '@/shared/utils/lifecycle';
import type { StudentCaseDetail, StudentReviewDetail, StudentReviewRow } from '@/features/lifecycle/students/types';

/*
 * Student research workspace API. Backed by the mock lifecycle store until the
 * backend is ready; swap each body for apiClient calls against ENDPOINTS.lifecycle.
 */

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

/** The signed-in student's research cases, active first. */
export const listMyCases = (user: SessionUser): Promise<ResearchCase[]> =>
  mockQuery(
    () =>
      researchCasesTable
        .list()
        .filter((item) => isStudentOf(user, item))
        .sort((a, b) => (a.status === b.status ? b.academicYear.localeCompare(a.academicYear) : a.status === 'active' ? -1 : 1))
        .map(forStudent),
    { empty: () => [] },
  );

export const getMyCase = (user: SessionUser, caseId: string): Promise<StudentCaseDetail> =>
  mockQuery(() => {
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

/** Student-visible reviews across every case, newest first. */
export const listMyReviews = (user: SessionUser): Promise<StudentReviewRow[]> =>
  mockQuery(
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

export const getMyReview = (user: SessionUser, reviewId: string): Promise<StudentReviewDetail> =>
  mockQuery(() => {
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

/* Writes. Each passes the record version the screen loaded so stale saves surface as conflicts. */

const caseVersion = (caseId: string) => () => researchCasesTable.get(caseId).version;
const cycleVersion = (cycleId: string) => () => correctionCyclesTable.get(cycleId).version;

export const proposeTitle = (user: SessionUser, caseId: string, input: TitleInput, expectedVersion: number) =>
  mockMutation(() => submitTitle(user, caseId, input), { expectedVersion, currentVersion: caseVersion(caseId) });

export const saveDraft = (user: SessionUser, caseId: string, file: StoredFile | null, expectedVersion: number) =>
  mockMutation(() => saveWorkingDraft(user, caseId, file), { expectedVersion, currentVersion: caseVersion(caseId) });

export const submitFormalThesis = (user: SessionUser, caseId: string, kind: SubmissionKind, file: StoredFile, expectedVersion: number) =>
  mockMutation(() => submitThesis(user, caseId, kind, file), { expectedVersion, currentVersion: caseVersion(caseId) });

export const saveCorrections = (user: SessionUser, cycleId: string, progress: CorrectionProgress, expectedVersion: number) =>
  mockMutation(() => saveCorrectionProgress(user, cycleId, progress), { expectedVersion, currentVersion: cycleVersion(cycleId) });

export const submitCorrections = (user: SessionUser, cycleId: string, progress: CorrectionProgress, expectedVersion: number) =>
  mockMutation(
    () => {
      requireStudentCycle(user, cycleId);
      return submitCorrectedVersion(user, cycleId, progress);
    },
    { expectedVersion, currentVersion: cycleVersion(cycleId) },
  );

export type { CorrectionProgress, TitleInput };
