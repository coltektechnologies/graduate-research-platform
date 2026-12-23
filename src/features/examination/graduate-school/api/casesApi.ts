import { ENDPOINTS, gale, galeAll, type GalePage } from '@/shared/api';
import { getAcademicStructure } from './structureApi';
import type { CaseRow } from './studentsApi';

/*
 * Research case lists and supervisors for the Graduate School.
 *   GET  /research-cases                                   scoped, filterable list
 *   GET  /research-cases/{id}/supervisors                  current and past supervisors
 *   GET  /research-cases/{id}/supervisors/requirements     team rule + case revision
 *   POST /research-cases/{id}/supervisors                  assign the full team
 *   POST /research-cases/{id}/supervisors/{a}/reassign     replace one supervisor
 *   GET  /academics                                        directory for choosing supervisors
 */

const CASES = ENDPOINTS.lifecycle.cases;

export interface CaseFilters {
  q?: string;
  stage?: string;
  attention?: string;
  actionOwner?: string;
  programmeId?: string;
}

export interface CaseListItem extends CaseRow {
  programme: string;
}

const withProgramme = async (institutionId: string, rows: CaseRow[]): Promise<CaseListItem[]> => {
  const structure = await getAcademicStructure(institutionId);
  return rows.map((row) => ({ ...row, programme: structure.programmeName(row.programmeId) }));
};

/** Cases the person may see, filtered on the server, newest first. */
export async function listResearchCases(institutionId: string, filters: CaseFilters = {}): Promise<CaseListItem[]> {
  const query = {
    q: filters.q?.trim() || undefined,
    stage: filters.stage || undefined,
    attention: filters.attention || undefined,
    actionOwner: filters.actionOwner || undefined,
    programmeId: filters.programmeId || undefined,
  };
  const rows = await galeAll<CaseRow>(CASES.list, { institutionId, query }, 10);
  return withProgramme(institutionId, rows);
}

/** The list row for one case: carries the student name the detail response leaves out. */
export async function getCaseSummary(institutionId: string, caseId: string): Promise<CaseListItem | null> {
  const page = await gale<GalePage<CaseRow>>(CASES.list, { institutionId, query: { q: caseId, limit: 5 } });
  const row = page.items.find((item) => item.id === caseId);
  return row ? (await withProgramme(institutionId, [row]))[0] ?? null : null;
}

// ------------------------------------------------------------------ supervisors

export type SupervisorResponsibility = 'primary' | 'co_supervisor';

export interface SupervisorAssignment {
  id: string;
  academicId: string;
  responsibility: SupervisorResponsibility;
  displayName: string;
  academicTitle: string | null;
  assignedAt: string;
  endedAt: string | null;
  endReason: string | null;
  replacesAssignmentId: string | null;
  revision: number;
}

export interface CaseSupervisors {
  caseId: string;
  current: SupervisorAssignment[];
  history: SupervisorAssignment[];
}

/** Current and historical supervisors of a case. */
export const getCaseSupervisors = (institutionId: string, caseId: string): Promise<CaseSupervisors> =>
  gale<CaseSupervisors>(CASES.supervisors(caseId), { institutionId });

export type SupervisorRequirements =
  | {
      status: 'resolved';
      caseRevision: number;
      requiredSupervisorCount: number;
      categoryMinimums: { primaryMinimum: number; coSupervisorMinimum: number };
    }
  | { status: 'unconfigured' | 'invalid'; caseRevision: number; missing?: string[] };

/** The team the case needs and the case revision to send with the assignment. */
export const getSupervisorRequirements = (institutionId: string, caseId: string): Promise<SupervisorRequirements> =>
  gale<SupervisorRequirements>(CASES.supervisorRequirements(caseId), { institutionId });

export interface NewSupervisor {
  academicId: string;
  responsibility: SupervisorResponsibility;
}

/** Assigns the complete supervisor team. */
export const assignSupervisors = (
  institutionId: string,
  caseId: string,
  expectedRevision: number,
  supervisors: NewSupervisor[],
  idempotencyKey: string,
): Promise<unknown> =>
  gale(CASES.supervisors(caseId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { expectedRevision, supervisors },
  });

/** Replaces one current supervisor, keeping the same responsibility. */
export const reassignSupervisor = (
  institutionId: string,
  caseId: string,
  assignmentId: string,
  input: { expectedRevision: number; replacementAcademicId: string; reason: string },
  idempotencyKey: string,
): Promise<unknown> =>
  gale(CASES.reassignSupervisor(caseId, assignmentId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { ...input, reason: input.reason.trim() },
  });

// ------------------------------------------------------------------ academic directory

export interface Academic {
  academicId: string;
  displayName: string;
  title: string | null;
  specialization: string | null;
  organizationLabel: string | null;
  affiliation: 'internal' | 'external';
  status: 'active' | 'deactivated';
  availability: string;
  eligibleFor: { supervision: boolean; examination: boolean };
  school: { id: string; name: string } | null;
  department: { id: string; name: string } | null;
}

/** Academics eligible to supervise, optionally filtered by name. */
export const searchSupervisors = (institutionId: string, q = ''): Promise<Academic[]> =>
  galeAll<Academic>(
    ENDPOINTS.lifecycle.academics.list,
    { institutionId, query: { q: q.trim() || undefined, purpose: 'supervision', affiliation: 'internal' } },
    5,
  );

export interface Workload {
  currentSupervision: number;
  historicalSupervision: number;
  currentExternalExamination: number;
  historicalExternalExamination: number;
}

export interface AcademicDetail extends Academic {
  workload: Workload;
}

export interface AcademicAssignment {
  assignmentId: string;
  caseId: string;
  kind: string; // e.g. supervisor_primary, supervisor_co_supervisor, external_examiner
  status: string;
  assignedAt: string;
  endedAt: string | null;
}

/** Searches the directory the person may browse. */
export const browseAcademics = (
  institutionId: string,
  filters: { q?: string; affiliation?: string; eligibleOnly?: boolean } = {},
): Promise<Academic[]> =>
  galeAll<Academic>(
    ENDPOINTS.lifecycle.academics.list,
    {
      institutionId,
      query: {
        q: filters.q?.trim() || undefined,
        affiliation: filters.affiliation || undefined,
        eligibleOnly: filters.eligibleOnly === false ? 'false' : undefined,
      },
    },
    10,
  );

/** One academic with workload counts. */
export const getAcademic = (institutionId: string, academicId: string): Promise<AcademicDetail> =>
  gale<AcademicDetail>(ENDPOINTS.lifecycle.academics.detail(academicId), { institutionId });

/** The academic's supervision and examination assignments, newest first. */
export const getAcademicAssignments = (institutionId: string, academicId: string): Promise<AcademicAssignment[]> =>
  galeAll<AcademicAssignment>(ENDPOINTS.lifecycle.academics.assignments(academicId), { institutionId }, 5);
