import { createId } from '@/mocks/db/table';
import { MOCK_NOW, nowIso } from '@/mocks/clock';
import { MockRequestError } from '@/mocks/request';
import type { SessionUser } from '@/shared/types/platform';
import type {
  ActivityActor,
  CorrectionCycle,
  DepartmentClearance,
  ResearchCase,
  Review,
  ReviewStatus,
  StoredFile,
  SubmissionKind,
  SupervisorRole,
  ThesisVersion,
} from '@/shared/types/lifecycle';
import { approvedTitle, versionLabel } from '@/shared/utils/lifecycle';
import { clearancesTable, correctionCyclesTable, researchCasesTable, reviewsTable } from './index';
import { HOD_DEPARTMENTS } from './seed';

/*
 * Mock backend for the research lifecycle (Figma 06, 07). Owner: Developer B.
 * Every handler checks the caller's role and relationship to the case, so
 * permissions hold even if a screen shows an action it should not.
 * Replace with API calls when the backend is ready.
 */

const DAY_MS = 86_400_000;
/** Days a supervisor has to review a formal submission. */
export const REVIEW_WINDOW_DAYS = 14;
/** Days a student has to address requested corrections. */
export const CORRECTION_WINDOW_DAYS = 14;
/** Days the Head of Department has to clear a thesis. */
export const CLEARANCE_WINDOW_DAYS = 5;
/** Largest thesis file accepted, in bytes. */
export const MAX_THESIS_BYTES = 50_000_000;

const daysAfterNow = (days: number) => new Date(MOCK_NOW.getTime() + days * DAY_MS).toISOString();

const forbidden = () => new MockRequestError('You do not have permission to perform this action on this research case.');
const invalid = (message: string) => new MockRequestError(message);

/* ------------------------------------------------------------------ access */

export const isStudentOf = (user: SessionUser, researchCase: ResearchCase) =>
  user.role === 'STUDENT' && researchCase.studentUserId === user.id;

/** The caller's supervisory role on the case, or null. */
export const supervisorRoleOf = (user: SessionUser, researchCase: ResearchCase): SupervisorRole | null =>
  user.role === 'SUPERVISOR' ? (researchCase.supervisors.find((item) => item.userId === user.id)?.role ?? null) : null;

export const hodDepartment = (user: SessionUser): string | null => (user.role === 'HOD' ? (HOD_DEPARTMENTS[user.id] ?? null) : null);

export const isHodOf = (user: SessionUser, researchCase: ResearchCase) => {
  const department = hodDepartment(user);
  return department !== null && researchCase.department === department;
};

export const canViewAsAcademic = (user: SessionUser, researchCase: ResearchCase) =>
  supervisorRoleOf(user, researchCase) !== null || isHodOf(user, researchCase);

export const requireStudentCase = (user: SessionUser, caseId: string): ResearchCase => {
  const researchCase = researchCasesTable.find(caseId);
  if (!researchCase || !isStudentOf(user, researchCase)) throw new MockRequestError('Research case not found.');
  return researchCase;
};

export const requireAcademicCase = (user: SessionUser, caseId: string): ResearchCase => {
  const researchCase = researchCasesTable.find(caseId);
  if (!researchCase || !canViewAsAcademic(user, researchCase)) throw new MockRequestError('Research case not found.');
  return researchCase;
};

const requireActive = (researchCase: ResearchCase) => {
  if (researchCase.status !== 'active') throw invalid('This research case is closed. Its records are read only.');
};

/* ----------------------------------------------------------------- helpers */

const actorFor = (user: SessionUser): ActivityActor =>
  user.role === 'STUDENT' ? 'student' : user.role === 'HOD' ? 'hod' : user.role === 'SUPERVISOR' ? 'supervisor' : 'system';

/** Applies a patch to the case, logs the event and bumps its version. */
const updateCase = (caseId: string, patch: Partial<ResearchCase>, event?: { text: string; actor: ActivityActor; studentVisible?: boolean }) =>
  researchCasesTable.update(caseId, (current) => ({
    ...patch,
    activity: event
      ? [{ id: createId('act'), at: nowIso(), text: event.text, actor: event.actor, studentVisible: event.studentVisible ?? true }, ...current.activity]
      : current.activity,
    version: current.version + 1,
  }));

const findVersion = (researchCase: ResearchCase, versionId: string): ThesisVersion => {
  const version = researchCase.versions.find((item) => item.id === versionId);
  if (!version) throw new MockRequestError('Thesis version not found.');
  return version;
};

const setVersionStatus = (researchCase: ResearchCase, versionId: string, status: ThesisVersion['status']) =>
  researchCase.versions.map((item) => (item.id === versionId ? { ...item, status } : item));

export const openCycleFor = (caseId: string): CorrectionCycle | undefined =>
  correctionCyclesTable.list().find((cycle) => cycle.caseId === caseId && cycle.status === 'open');

const versionUnderReview = (researchCase: ResearchCase) => researchCase.versions.find((item) => item.status === 'internal_review');

const assignReviews = (researchCase: ResearchCase, versionId: string) => {
  const dueAt = daysAfterNow(REVIEW_WINDOW_DAYS);
  for (const supervisor of researchCase.supervisors) {
    reviewsTable.insert({
      id: createId('rev'),
      caseId: researchCase.id,
      kind: 'thesis',
      subjectId: versionId,
      reviewerId: supervisor.userId,
      reviewerName: supervisor.name,
      reviewerRole: supervisor.role,
      status: 'pending',
      dueAt,
      decidedAt: null,
      comment: null,
      attachment: null,
      cycleId: null,
      version: 1,
    });
  }
  return dueAt;
};

/** Splits reviewer comments into individual correction requirements. */
const toRequirements = (comment: string) =>
  comment
    .split(/\n+|(?<=[.;])\s+(?=[A-Z])/)
    .map((line) => line.replace(/^[-•\d.)\s]+/, '').trim())
    .filter(Boolean)
    .map((label) => ({ id: createId('req'), label, addressed: false, verified: false }));

/**
 * Called after any decision on a version. When the whole supervisory committee has
 * approved and any linked correction cycle is cleared, the version is approved and the case
 * moves on: drafts return to research, final theses go to departmental clearance.
 */
const settleVersion = (caseId: string, versionId: string, user: SessionUser) => {
  const researchCase = researchCasesTable.get(caseId);
  const version = findVersion(researchCase, versionId);
  if (version.status !== 'internal_review') return;
  const reviews = reviewsTable.list().filter((item) => item.kind === 'thesis' && item.subjectId === versionId);
  const linkedCycle = version.answersCycleId ? correctionCyclesTable.find(version.answersCycleId) : undefined;
  if (reviews.some((item) => item.status !== 'approved') || (linkedCycle && linkedCycle.status !== 'cleared')) return;

  const label = versionLabel(version);
  if (version.kind === 'draft') {
    updateCase(
      caseId,
      { versions: setVersionStatus(researchCase, versionId, 'approved'), stage: 'research_active', attention: 'normal', actionOwner: researchCase.studentName, nextAction: 'Prepare the final thesis in your working draft', dueAt: null },
      { text: `Supervisory committee cleared ${label}`, actor: actorFor(user) },
    );
    return;
  }

  const requestedAt = nowIso();
  clearancesTable.insert({
    id: createId('clr'),
    caseId,
    versionId,
    status: 'pending',
    requestedAt,
    decidedAt: null,
    decidedBy: null,
    remarks: null,
    version: 1,
  });
  updateCase(
    caseId,
    {
      versions: setVersionStatus(researchCase, versionId, 'approved'),
      stage: 'department_clearance',
      attention: 'action_required',
      actionOwner: 'Head of Department',
      nextAction: `Departmental clearance of ${label}`,
      dueAt: daysAfterNow(CLEARANCE_WINDOW_DAYS),
    },
    { text: `Supervisory committee cleared ${label} · departmental clearance requested`, actor: actorFor(user) },
  );
};

/* ------------------------------------------------------------ student side */

export interface TitleInput {
  title: string;
  note: string;
}

/** Proposes a title, or a formal amendment when one is already approved. */
export const submitTitle = (user: SessionUser, caseId: string, input: TitleInput) => {
  const researchCase = requireStudentCase(user, caseId);
  requireActive(researchCase);
  const title = input.title.trim();
  if (title.length < 10) throw invalid('Enter a research title of at least 10 characters.');
  const pending = researchCase.titles.some((entry) => entry.status === 'submitted' || entry.status === 'amendment_requested');
  if (pending) throw invalid('A title proposal is already waiting for a supervisor decision.');
  const approved = approvedTitle(researchCase);
  if (approved && !input.note.trim()) throw invalid('Give a reason for the title amendment.');
  if (approved?.title === title) throw invalid('The amended title must differ from the approved title.');
  const primary = researchCase.supervisors.find((item) => item.role === 'primary');
  if (!primary) throw invalid('No primary supervisor is assigned to this research case.');

  const entryId = createId('ttl');
  const status = approved ? 'amendment_requested' : 'submitted';
  const dueAt = daysAfterNow(7);
  reviewsTable.insert({
    id: createId('rev'),
    caseId,
    kind: 'title',
    subjectId: entryId,
    reviewerId: primary.userId,
    reviewerName: primary.name,
    reviewerRole: 'primary',
    status: 'pending',
    dueAt,
    decidedAt: null,
    comment: null,
    attachment: null,
    cycleId: null,
    version: 1,
  });
  return updateCase(
    caseId,
    {
      titles: [...researchCase.titles, { id: entryId, title, status, at: nowIso(), note: input.note.trim(), comment: null, decidedBy: null, decidedAt: null }],
      ...(approved ? {} : { stage: 'title_approval' as const, actionOwner: primary.name, nextAction: 'Primary supervisor title decision', dueAt }),
    },
    { text: approved ? 'Title amendment requested' : 'Research title proposed', actor: 'student' },
  );
};

/** Saves or replaces the private working draft. Supervisors are not notified. */
export const saveWorkingDraft = (user: SessionUser, caseId: string, file: StoredFile | null) => {
  const researchCase = requireStudentCase(user, caseId);
  requireActive(researchCase);
  if (file && file.sizeBytes > MAX_THESIS_BYTES) throw invalid('The file is larger than 50 MB.');
  return updateCase(caseId, { workingDraft: { file: file ?? researchCase.workingDraft.file, savedAt: nowIso() } }, { text: 'Working draft saved', actor: 'student' });
};

/** Why a formal submission is not possible right now, or null when it is. */
export const submissionBlocker = (researchCase: ResearchCase): string | null => {
  if (researchCase.status !== 'active') return 'This research case is closed.';
  if (!approvedTitle(researchCase)) return 'A research title must be approved before you can submit a thesis.';
  const underReview = versionUnderReview(researchCase);
  if (underReview) return `${versionLabel(underReview)} is still under review. You can submit again once the review cycle ends.`;
  if (openCycleFor(researchCase.id)) return 'A correction cycle is open. Submit the corrected version from Corrections.';
  if (researchCase.stage === 'department_clearance' || researchCase.stage === 'external_review' || researchCase.stage === 'defense' || researchCase.stage === 'completion')
    return 'Your thesis has progressed beyond internal review.';
  return null;
};

/** Creates the next immutable thesis version and assigns the supervisory committee. */
export const submitThesis = (user: SessionUser, caseId: string, kind: SubmissionKind, file: StoredFile) => {
  const researchCase = requireStudentCase(user, caseId);
  const blocker = submissionBlocker(researchCase);
  if (blocker) throw invalid(blocker);
  if (!file.name.toLowerCase().endsWith('.pdf')) throw invalid('Formal submissions must be a PDF file.');
  if (file.sizeBytes > MAX_THESIS_BYTES) throw invalid('The file is larger than 50 MB.');

  // Numbering continues across kinds, so "Final Thesis v2" follows "Draft Thesis v1".
  const version: ThesisVersion = { id: createId('ver'), kind, number: researchCase.versions.length + 1, file: { ...file, uploadedAt: nowIso() }, submittedAt: nowIso(), status: 'internal_review', answersCycleId: null };
  const dueAt = assignReviews(researchCase, version.id);
  const primary = researchCase.supervisors.find((item) => item.role === 'primary');
  return updateCase(
    caseId,
    { versions: [...researchCase.versions, version], stage: 'internal_review', attention: 'normal', actionOwner: primary?.name ?? 'Supervisory committee', nextAction: 'Supervisor decision', dueAt },
    { text: `${versionLabel(version)} formally submitted`, actor: 'student' },
  );
};

export interface CorrectionProgress {
  addressed: Record<string, boolean>;
  response: string;
  workingFile: StoredFile | null;
}

export const requireStudentCycle = (user: SessionUser, cycleId: string): CorrectionCycle => {
  const cycle = correctionCyclesTable.find(cycleId);
  if (!cycle) throw new MockRequestError('Correction cycle not found.');
  requireStudentCase(user, cycle.caseId);
  return cycle;
};

/** Saves the student's progress on an open correction cycle. */
export const saveCorrectionProgress = (user: SessionUser, cycleId: string, progress: CorrectionProgress) => {
  const cycle = requireStudentCycle(user, cycleId);
  if (cycle.status !== 'open') throw invalid('This correction cycle is no longer open.');
  if (progress.workingFile && progress.workingFile.sizeBytes > MAX_THESIS_BYTES) throw invalid('The file is larger than 50 MB.');
  return correctionCyclesTable.update(cycleId, {
    requirements: cycle.requirements.map((item) => ({ ...item, addressed: progress.addressed[item.id] ?? item.addressed })),
    response: progress.response,
    workingFile: progress.workingFile,
    version: cycle.version + 1,
  });
};

/** Submits the corrected version: a new immutable version reviewed by the committee and verified against the cycle. */
export const submitCorrectedVersion = (user: SessionUser, cycleId: string, progress: CorrectionProgress) => {
  const cycle = saveCorrectionProgress(user, cycleId, progress);
  if (cycle.requirements.some((item) => !item.addressed)) throw invalid('Mark every required change as addressed before submitting.');
  if (!cycle.response.trim()) throw invalid('Summarise how the requested changes were addressed.');
  if (!cycle.workingFile) throw invalid('Upload the corrected thesis file before submitting.');

  const researchCase = researchCasesTable.get(cycle.caseId);
  const source = findVersion(researchCase, cycle.sourceVersionId);
  const version: ThesisVersion = {
    id: createId('ver'),
    kind: source.kind,
    number: researchCase.versions.length + 1,
    file: { ...cycle.workingFile, uploadedAt: nowIso() },
    submittedAt: nowIso(),
    status: 'internal_review',
    answersCycleId: cycle.id,
  };
  correctionCyclesTable.update(cycleId, { status: 'submitted', correctedVersionId: version.id, version: cycle.version + 1 });
  const dueAt = assignReviews(researchCase, version.id);
  const verifier = researchCase.supervisors.find((item) => item.userId === cycle.verifierId);
  return updateCase(
    researchCase.id,
    { versions: [...researchCase.versions, version], stage: 'internal_review', attention: 'normal', actionOwner: verifier?.name ?? 'Supervisory committee', nextAction: `Verify correction cycle ${cycle.number}`, dueAt },
    { text: `Corrected ${versionLabel(version)} submitted for correction cycle ${cycle.number}`, actor: 'student' },
  );
};

/* ----------------------------------------------------------- academic side */

export const requireReviewer = (user: SessionUser, reviewId: string): { review: Review; researchCase: ResearchCase } => {
  const review = reviewsTable.find(reviewId);
  if (!review) throw new MockRequestError('Review not found.');
  const researchCase = requireAcademicCase(user, review.caseId);
  return { review, researchCase };
};

export interface ReviewDecisionInput {
  decision: Exclude<ReviewStatus, 'pending'>;
  comment: string;
  attachment: StoredFile | null;
}

/** Records one supervisor's decision against the exact thesis version under review. */
export const decideThesisReview = (user: SessionUser, reviewId: string, input: ReviewDecisionInput) => {
  const { review, researchCase } = requireReviewer(user, reviewId);
  if (review.reviewerId !== user.id || review.kind !== 'thesis') throw forbidden();
  requireActive(researchCase);
  if (review.status !== 'pending') throw invalid('This review has already been decided.');
  const version = findVersion(researchCase, review.subjectId);
  if (version.status !== 'internal_review') throw invalid(`${versionLabel(version)} is no longer under review.`);
  const comment = input.comment.trim();
  if (input.decision === 'changes_requested' && !comment) throw invalid('Add comments explaining the changes you are requesting.');

  const label = versionLabel(version);
  if (input.decision === 'approved') {
    reviewsTable.update(reviewId, { status: 'approved', decidedAt: nowIso(), comment: comment || null, attachment: input.attachment, version: review.version + 1 });
    updateCase(researchCase.id, {}, { text: `${user.name} approved ${label}`, actor: 'supervisor' });
    settleVersion(researchCase.id, version.id, user);
    return reviewsTable.get(reviewId);
  }

  const cycleNumber = correctionCyclesTable.list().filter((item) => item.caseId === researchCase.id).length + 1;
  const cycle = correctionCyclesTable.insert({
    id: createId('cyc'),
    caseId: researchCase.id,
    number: cycleNumber,
    source: 'internal',
    route: 'internal_verification',
    sourceVersionId: version.id,
    requestedAt: nowIso(),
    dueAt: daysAfterNow(CORRECTION_WINDOW_DAYS),
    requirements: toRequirements(comment),
    workingFile: null,
    response: '',
    correctedVersionId: null,
    status: 'open',
    verifierId: user.id,
    returnNotes: [],
    version: 1,
  });
  reviewsTable.update(reviewId, { status: 'changes_requested', decidedAt: nowIso(), comment, attachment: input.attachment, cycleId: cycle.id, version: review.version + 1 });
  updateCase(
    researchCase.id,
    { versions: setVersionStatus(researchCase, version.id, 'changes_requested'), stage: 'corrections', attention: 'normal', actionOwner: researchCase.studentName, nextAction: `Address correction cycle ${cycle.number}`, dueAt: cycle.dueAt },
    { text: `${label} returned for revision by ${user.name} · correction cycle ${cycle.number} opened`, actor: 'supervisor' },
  );
  return reviewsTable.get(reviewId);
};

/** Primary supervisor approves a proposed title or amendment, or requests changes. */
export const decideTitleReview = (user: SessionUser, reviewId: string, decision: Exclude<ReviewStatus, 'pending'>, comment: string) => {
  const { review, researchCase } = requireReviewer(user, reviewId);
  if (review.reviewerId !== user.id || review.kind !== 'title') throw forbidden();
  requireActive(researchCase);
  if (review.status !== 'pending') throw invalid('This title proposal has already been decided.');
  const text = comment.trim();
  if (decision === 'changes_requested' && !text) throw invalid('Add a comment explaining the changes you are requesting.');
  const entry = researchCase.titles.find((item) => item.id === review.subjectId);
  if (!entry) throw new MockRequestError('Title proposal not found.');

  const decidedAt = nowIso();
  reviewsTable.update(reviewId, { status: decision, decidedAt, comment: text || null, version: review.version + 1 });
  const amendment = entry.status === 'amendment_requested';
  const titles = researchCase.titles.map((item) =>
    item.id === entry.id ? { ...item, status: decision === 'approved' ? ('approved' as const) : ('changes_requested' as const), comment: text || null, decidedBy: user.name, decidedAt } : item,
  );
  const stagePatch: Partial<ResearchCase> =
    amendment || researchCase.stage !== 'title_approval'
      ? {}
      : decision === 'approved'
        ? { stage: 'research_active', attention: 'normal', actionOwner: researchCase.studentName, nextAction: 'Develop your thesis in the working draft', dueAt: null }
        : { actionOwner: researchCase.studentName, nextAction: 'Revise and resubmit the research title', dueAt: null };
  return updateCase(researchCase.id, { titles, ...stagePatch }, {
    text: decision === 'approved' ? (amendment ? 'Title amendment approved' : 'Research title approved') : 'Changes requested on the research title',
    actor: 'supervisor',
  });
};

export const requireVerifier = (user: SessionUser, cycleId: string): { cycle: CorrectionCycle; researchCase: ResearchCase } => {
  const cycle = correctionCyclesTable.find(cycleId);
  if (!cycle) throw new MockRequestError('Correction cycle not found.');
  const researchCase = requireAcademicCase(user, cycle.caseId);
  return { cycle, researchCase };
};

export interface VerificationInput {
  verified: Record<string, boolean>;
  outcome: 'clear' | 'return';
  note: string;
}

/** Verifies corrected work against the cycle, or returns it with new instructions. */
export const verifyCorrections = (user: SessionUser, cycleId: string, input: VerificationInput) => {
  const { cycle, researchCase } = requireVerifier(user, cycleId);
  if (cycle.verifierId !== user.id) throw forbidden();
  requireActive(researchCase);
  if (cycle.status !== 'submitted' || !cycle.correctedVersionId) throw invalid('There is no corrected version waiting for verification.');
  const requirements = cycle.requirements.map((item) => ({ ...item, verified: input.verified[item.id] ?? item.verified }));
  const note = input.note.trim();
  const correctedVersion = findVersion(researchCase, cycle.correctedVersionId);
  const ownReview = reviewsTable.list().find((item) => item.subjectId === correctedVersion.id && item.reviewerId === user.id && item.status === 'pending');

  if (input.outcome === 'clear') {
    if (requirements.some((item) => !item.verified)) throw invalid('Confirm every required change before clearing the cycle.');
    correctionCyclesTable.update(cycleId, { requirements, status: 'cleared', version: cycle.version + 1 });
    if (ownReview) reviewsTable.update(ownReview.id, { status: 'approved', decidedAt: nowIso(), comment: note || `Correction cycle ${cycle.number} verified and cleared.`, version: ownReview.version + 1 });
    updateCase(researchCase.id, {}, { text: `Correction cycle ${cycle.number} verified and cleared by ${user.name}`, actor: 'supervisor' });
    settleVersion(researchCase.id, correctedVersion.id, user);
    return correctionCyclesTable.get(cycleId);
  }

  if (!note) throw invalid('Add instructions for the further changes you need.');
  const returnedAt = nowIso();
  const dueAt = daysAfterNow(CORRECTION_WINDOW_DAYS);
  correctionCyclesTable.update(cycleId, {
    requirements: requirements.map((item) => (item.verified ? item : { ...item, addressed: false })),
    status: 'open',
    dueAt,
    correctedVersionId: null,
    returnNotes: [...cycle.returnNotes, { at: returnedAt, by: user.name, note }],
    version: cycle.version + 1,
  });
  if (ownReview) reviewsTable.update(ownReview.id, { status: 'changes_requested', decidedAt: returnedAt, comment: note, cycleId, version: ownReview.version + 1 });
  return updateCase(
    researchCase.id,
    { versions: setVersionStatus(researchCase, correctedVersion.id, 'changes_requested'), stage: 'corrections', attention: 'normal', actionOwner: researchCase.studentName, nextAction: `Address correction cycle ${cycle.number}`, dueAt },
    { text: `Correction cycle ${cycle.number} returned for further changes by ${user.name}`, actor: 'supervisor' },
  );
};

export const requireClearance = (user: SessionUser, clearanceId: string): { clearance: DepartmentClearance; researchCase: ResearchCase } => {
  const clearance = clearancesTable.find(clearanceId);
  if (!clearance) throw new MockRequestError('Clearance request not found.');
  const researchCase = requireAcademicCase(user, clearance.caseId);
  return { clearance, researchCase };
};

/** Head of Department clears the thesis for Graduate School submission, or returns it. */
export const decideClearance = (user: SessionUser, clearanceId: string, outcome: 'cleared' | 'returned', remarks: string) => {
  const { clearance, researchCase } = requireClearance(user, clearanceId);
  if (!isHodOf(user, researchCase)) throw forbidden();
  requireActive(researchCase);
  if (clearance.status !== 'pending') throw invalid('This clearance request has already been decided.');
  const text = remarks.trim();
  if (outcome === 'returned' && !text) throw invalid('Add remarks explaining why the thesis is returned.');

  const decidedAt = nowIso();
  clearancesTable.update(clearanceId, { status: outcome, decidedAt, decidedBy: user.name, remarks: text || null, version: clearance.version + 1 });
  const label = versionLabel(findVersion(researchCase, clearance.versionId));
  if (outcome === 'cleared') {
    return updateCase(
      researchCase.id,
      { stage: 'external_review', attention: 'normal', actionOwner: 'Graduate School', nextAction: 'Graduate School submission validation', dueAt: null },
      { text: `Departmental clearance granted for ${label}`, actor: 'hod' },
    );
  }
  return updateCase(
    researchCase.id,
    { stage: 'research_active', attention: 'normal', actionOwner: researchCase.studentName, nextAction: 'Address departmental remarks and resubmit', dueAt: null },
    { text: `Departmental clearance returned for ${label}: ${text}`, actor: 'hod' },
  );
};
