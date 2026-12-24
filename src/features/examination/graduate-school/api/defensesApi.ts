import { ENDPOINTS, gale, galeAll } from '@/shared/api';
import { dataChanges } from '@/mocks';
import { getAcademicStructure } from './structureApi';

const D = ENDPOINTS.examination.defenses;
const A = ENDPOINTS.examination.defenseAttempts;
const IA = ENDPOINTS.platform.institutionAdmin;

const changed = <T>(result: T): T => {
  dataChanges.notify();
  return result;
};

// ---------------------------------------------------------------- queue

export interface DefenseEligibility {
  /** Research case id. */
  id: string;
  name: string;
  title: string | null;
  versionId: string | null;
  /** Active external report, needed to record a defense clearance. */
  sourceReportId: string | null;
  programmeId: string;
  programme: string;
  stage: string;
  /** Case revision. */
  revision: number;
  enrolmentStatus: string;
  clearanceId: string | null;
  attemptNumber: number | null;
  attemptStatus: string | null;
  lastOutcome: string | null;
  activeCorrection: boolean;
  policyConfigured: boolean;
  reDefenseAllowed: boolean | null;
  maxAttempts: number | null;
  clearanceRequired: boolean | null;
  newClearance: boolean | null;
  eligible: boolean;
  canClear: boolean;
  canSchedule: boolean;
  blockedReasons: string[];
  availableActions: string[];
}

export interface DefenseSession {
  id: string;
  academicYearId: string;
  termId: string;
  startsAt: string;
  endsAt: string;
  venue: string;
  /** draft, published, postponed, cancelled or completed. */
  status: string;
  revision: number;
  slotCount: number;
}

export interface DefenseQueue {
  students: DefenseEligibility[];
  sessions: DefenseSession[];
}

export const listEligibility = async (institutionId: string): Promise<DefenseEligibility[]> => {
  const [rows, structure] = await Promise.all([
    galeAll<Omit<DefenseEligibility, 'programme'>>(D.eligibility, { institutionId, query: { limit: 25 } }, 8),
    getAcademicStructure(institutionId),
  ]);
  return rows.map((row) => ({ ...row, programme: structure.programmeName(row.programmeId) }));
};

export const listSessions = (institutionId: string, status?: string) =>
  galeAll<DefenseSession>(D.list, { institutionId, query: { limit: 25, status: status || undefined } }, 8);

/** Defense-queue students and sessions in the person's scope. */
export async function getDefenseQueue(institutionId: string): Promise<DefenseQueue> {
  const [students, sessions] = await Promise.all([listEligibility(institutionId), listSessions(institutionId)]);
  return { students, sessions };
}

/** Starts a new numbered attempt, e.g. an allowed re-defense. */
export const createAttempt = (institutionId: string, row: DefenseEligibility, idempotencyKey: string) =>
  gale<{ attemptId: string; caseId: string }>(A.create(row.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedCaseRevision: row.revision, expectedVersionId: row.versionId },
  }).then(changed);

// ---------------------------------------------------------------- calendar

export interface CalendarPeriod {
  id: string;
  label: string;
  startsOn: string;
  endsOn: string;
  isCurrent: boolean;
}

export const listAcademicYears = (institutionId: string) => galeAll<CalendarPeriod>(IA.academicYears(institutionId), { institutionId }, 5);

export const listTerms = (institutionId: string, yearId: string) => galeAll<CalendarPeriod>(IA.terms(institutionId, yearId), { institutionId }, 5);

// ---------------------------------------------------------------- sessions

export interface PanelMember {
  memberId: string;
  /** chair or member. */
  role: string;
  appointedAt: string;
  endedAt?: string | null;
  reason?: string | null;
}

export interface DefenseSlot {
  id: string;
  caseId: string;
  attemptId: string;
  /** Attempt number. */
  number: number;
  versionId: string;
  startsAt: string;
  endsAt: string;
  status: string;
  revision: number;
  studentName: string;
  title: string;
  panel: PanelMember[];
}

export interface ScheduleEvent {
  id: string;
  slotId: string | null;
  attemptId: string | null;
  action: string;
  reason: string | null;
  createdAt: string;
}

export interface SessionDetail extends Omit<DefenseSession, 'slotCount'> {
  policyRevision: number | null;
  canManage: boolean;
  slots: DefenseSlot[];
  history: ScheduleEvent[];
  availableActions: string[];
}

export interface SessionInput {
  academicYearId: string;
  termId: string;
  /** ISO timestamps. */
  startsAt: string;
  endsAt: string;
  venue: string;
}

export const getSession = (institutionId: string, sessionId: string) => gale<SessionDetail>(D.detail(sessionId), { institutionId });

/** A draft session. The institution's defense rules must be set first. */
export const createSession = (institutionId: string, input: SessionInput, idempotencyKey: string) =>
  gale<SessionDetail>(D.create, { method: 'POST', institutionId, idempotencyKey, body: { ...input, venue: input.venue.trim() } }).then(changed);

export const updateSession = (institutionId: string, session: SessionDetail, input: SessionInput, idempotencyKey: string) =>
  gale<SessionDetail>(D.detail(session.id), {
    method: 'PATCH',
    institutionId,
    idempotencyKey,
    body: { ...input, venue: input.venue.trim(), expectedRevision: session.revision },
  }).then(changed);

export interface PanelInput {
  chairId: string | null;
  memberIds: string[];
}

export interface SlotInput {
  caseId: string;
  startsAt: string;
  endsAt: string;
  panel: PanelInput;
}

export const addSlots = (institutionId: string, session: SessionDetail, slots: SlotInput[], idempotencyKey: string) =>
  gale<SessionDetail>(D.slots(session.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedSessionRevision: session.revision, slots },
  }).then(changed);

/** Publishing checks conflicts and notifies the people involved. */
export const publishSession = (institutionId: string, session: SessionDetail, idempotencyKey: string) =>
  gale<SessionDetail>(D.publish(session.id), { method: 'POST', institutionId, idempotencyKey, body: { expectedRevision: session.revision } }).then(changed);

export const postponeSession = (institutionId: string, session: SessionDetail, reason: string, idempotencyKey: string) =>
  gale<SessionDetail>(D.postpone(session.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedRevision: session.revision, reason: reason.trim() },
  }).then(changed);

export const cancelSession = (institutionId: string, session: SessionDetail, reason: string, idempotencyKey: string) =>
  gale<SessionDetail>(D.cancel(session.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedRevision: session.revision, reason: reason.trim() },
  }).then(changed);

// ---------------------------------------------------------------- slots

export const updateSlot = (institutionId: string, slot: DefenseSlot, input: SlotInput, idempotencyKey: string) =>
  gale<unknown>(D.slot(slot.id), { method: 'PATCH', institutionId, idempotencyKey, body: { ...input, expectedSlotRevision: slot.revision } }).then(changed);

/** Draft sessions only: the case goes back to the queue and the slot stays in history. */
export const removeSlot = (institutionId: string, slot: DefenseSlot, reason: string, idempotencyKey: string) =>
  gale<unknown>(D.removeSlot(slot.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedSlotRevision: slot.revision, reason: reason.trim() },
  }).then(changed);

/** Published sessions: moves one student, optionally into another session. The old slot stays in history. */
export const rescheduleSlot = (
  institutionId: string,
  slot: DefenseSlot,
  input: { targetSessionId?: string; startsAt: string; endsAt: string; panel: PanelInput },
  reason: string,
  idempotencyKey: string,
) =>
  gale<unknown>(D.rescheduleSlot(slot.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedSlotRevision: slot.revision, ...input, reason: reason.trim() },
  }).then(changed);

export const replacePanelMember = (
  institutionId: string,
  slot: DefenseSlot,
  input: { outgoingMemberId: string; incomingMemberId: string; role: 'chair' | 'member' },
  reason: string,
  idempotencyKey: string,
) =>
  gale<unknown>(D.replacePanel(slot.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedSlotRevision: slot.revision, ...input, reason: reason.trim() },
  }).then(changed);

// ---------------------------------------------------------------- attempts

export const OUTCOME_CATEGORIES = ['pass', 'pass_minor_corrections', 'pass_major_corrections', 're_defense_required', 'fail'] as const;
export type OutcomeCategory = (typeof OUTCOME_CATEGORIES)[number];

export interface DefenseAttempt {
  id: string;
  caseId: string;
  programmeId: string;
  versionId: string;
  number: number;
  status: string;
  revision: number;
  caseRevision: number;
  caseStage: string;
  enrolmentStatus: string;
  slotId: string | null;
  sessionId: string | null;
  sessionStatus: string | null;
  startsAt: string | null;
  endsAt: string | null;
  canRecordOutcome: boolean;
  canSchedule: boolean;
  panel: PanelMember[];
  outcome: {
    id: string;
    category: string;
    label: string;
    policyRevision: number;
    attendance: { memberId: string; present: boolean }[];
    studentPresent: number;
    quorumMet: number;
    remarks: string;
    reportUploadId: string | null;
    correctionItems: string[];
    createdAt: string;
  } | null;
  history: { id: string; action: string; reason: string | null; createdAt: string }[];
  availableActions: string[];
}

export const getAttempt = (institutionId: string, attemptId: string) => gale<DefenseAttempt>(A.detail(attemptId), { institutionId });

export type AttemptEvent = 'no_show' | 'adjourned' | 'reconvened';

export const recordAttemptEvent = (institutionId: string, attempt: DefenseAttempt, event: AttemptEvent, reason: string, idempotencyKey: string) =>
  gale<DefenseAttempt>(A.events(attempt.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedAttemptRevision: attempt.revision, event, reason: reason.trim() },
  }).then(changed);

export interface OutcomeInput {
  category: OutcomeCategory;
  studentPresent: boolean;
  attendance: { memberId: string; present: boolean }[];
  remarks: string;
  reportUploadId: string | null;
  correctionItems: string[];
}

/** Final and immutable. It also decides the next step, such as post-defense corrections or a re-defense. */
export const recordOutcome = (institutionId: string, attempt: DefenseAttempt, input: OutcomeInput, idempotencyKey: string) =>
  gale<DefenseAttempt>(A.outcome(attempt.id), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      expectedAttemptRevision: attempt.revision,
      ...input,
      remarks: input.remarks.trim(),
      correctionItems: input.correctionItems.map((item) => item.trim()).filter(Boolean),
    },
  }).then(changed);

/** Uploads the official defense report PDF: reserve, send the bytes, then let the backend verify it. */
export async function uploadDefenseReport(institutionId: string, attemptId: string, file: File): Promise<string> {
  const reservation = await gale<{ uploadId: string; uploadUrl: string; requiredHeaders: Record<string, string> }>(A.reportUpload(attemptId), {
    method: 'POST',
    institutionId,
    body: { filename: file.name, contentType: 'application/pdf', sizeBytes: file.size },
  });
  const sent = await fetch(reservation.uploadUrl, { method: 'PUT', headers: reservation.requiredHeaders, body: file });
  if (!sent.ok) throw new Error(`The report could not be uploaded (${sent.status}).`);
  await gale(A.completeReportUpload(attemptId, reservation.uploadId), { method: 'POST', institutionId });
  return reservation.uploadId;
}

export const getAttemptReportLink = (institutionId: string, attemptId: string) =>
  gale<{ uploadId: string; filename: string; downloadUrl: string; expiresInSeconds: number }>(A.report(attemptId), { institutionId });
