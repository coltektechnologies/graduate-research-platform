import { ApiError, ENDPOINTS, gale, galeAll } from '@/shared/api';
import { getAcademicStructure } from './structureApi';

/*
 * Graduate School students and enrolments on the Gale backend.
 *   GET  /students                          visible profiles (scope-limited)
 *   GET  /students/{id}                     one profile
 *   GET  /students/{id}/enrolments          that student's enrolments
 *   POST /students                          new profile + account invitation
 *   POST /students/{id}/enrolments          new programme enrolment
 *   GET  /research-cases?studentProfileId=  the student's cases
 */

const STUDENTS = ENDPOINTS.lifecycle.students;
const CASES = ENDPOINTS.lifecycle.cases;

// ------------------------------------------------------------------ backend shapes

interface BackendStudentRow {
  id: string;
  officialName: string;
  revision: number;
  matchingEnrolments: { id: string; programmeId: string; cohortYear: number; status: string }[];
}

interface BackendStudent {
  id: string;
  officialName: string;
  revision: number;
  accountStatus: string;
  membershipStatus?: string;
}

interface BackendEnrolment {
  id: string;
  studentProfileId: string;
  programmeId: string;
  cohortYear: number;
  status: string;
  revision: number;
  createdAt: string;
  identifiers: { kind: string; value: string }[];
}

/** Research case row as GET /research-cases returns it. */
export interface CaseRow {
  id: string;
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
  studentProfileId: string;
  studentName: string;
  cohortYear: number;
}

// ------------------------------------------------------------------ view models

export interface StudentListItem {
  id: string;
  name: string;
  /** Most recent enrolment shown on the row. */
  programme: string;
  cohortYear: number | null;
  enrolmentStatus: string | null;
  enrolmentCount: number;
  /** Current research case on that enrolment, when one is open. */
  caseStage: string | null;
  caseAttention: string | null;
  caseId: string | null;
}

export interface StudentEnrolmentView {
  id: string;
  programmeId: string;
  programme: string;
  department: string | null;
  cohortYear: number;
  status: string;
  createdAt: string;
  identifiers: { kind: string; value: string }[];
  researchCase: CaseRow | null;
}

export interface StudentProfileView {
  id: string;
  name: string;
  revision: number;
  accountStatus: string;
  membershipStatus: string | null;
  enrolments: StudentEnrolmentView[];
}

export interface StudentFilters {
  q?: string;
  programmeId?: string;
  cohortYear?: number;
  status?: string;
}

export const IDENTIFIER_KINDS = ['index_number', 'student_id', 'registration_number'] as const;
export type IdentifierKind = (typeof IDENTIFIER_KINDS)[number];

// ------------------------------------------------------------------ reads

/** Cases in the institution, keyed by enrolment id (latest case wins). */
const casesByEnrolment = async (institutionId: string, query: Record<string, string> = {}): Promise<Map<string, CaseRow>> => {
  const cases = await galeAll<CaseRow>(CASES.list, { institutionId, query }).catch(() => [] as CaseRow[]);
  const map = new Map<string, CaseRow>();
  for (const row of cases) {
    const existing = map.get(row.enrolmentId);
    if (!existing || existing.createdAt < row.createdAt) map.set(row.enrolmentId, row);
  }
  return map;
};

/** Students the person may see, with the programme name and the case on their latest enrolment. */
export async function listStudents(institutionId: string, filters: StudentFilters = {}): Promise<StudentListItem[]> {
  const query = {
    q: filters.q?.trim() || undefined,
    programmeId: filters.programmeId || undefined,
    cohortYear: filters.cohortYear,
    status: filters.status || undefined,
  };
  const [rows, structure, cases] = await Promise.all([
    galeAll<BackendStudentRow>(STUDENTS.list, { institutionId, query }),
    getAcademicStructure(institutionId),
    casesByEnrolment(institutionId),
  ]);

  return rows.map((row) => {
    const enrolments = [...row.matchingEnrolments].sort((a, b) => b.cohortYear - a.cohortYear);
    const latest = enrolments.find((item) => item.status === 'active') ?? enrolments[0];
    const researchCase = latest ? cases.get(latest.id) : undefined;
    return {
      id: row.id,
      name: row.officialName,
      programme: latest ? structure.programmeName(latest.programmeId) : '—',
      cohortYear: latest?.cohortYear ?? null,
      enrolmentStatus: latest?.status ?? null,
      enrolmentCount: enrolments.length,
      caseStage: researchCase?.currentStage ?? null,
      caseAttention: researchCase?.attention ?? null,
      caseId: researchCase?.id ?? null,
    };
  });
}

/** One student with every visible enrolment and its research case. */
export async function getStudentProfile(institutionId: string, studentId: string): Promise<StudentProfileView> {
  const [student, enrolments, structure, cases] = await Promise.all([
    gale<BackendStudent>(STUDENTS.detail(studentId), { institutionId }),
    galeAll<BackendEnrolment>(STUDENTS.enrolments(studentId), { institutionId }),
    getAcademicStructure(institutionId),
    casesByEnrolment(institutionId, { studentProfileId: studentId }),
  ]);

  return {
    id: student.id,
    name: student.officialName,
    revision: student.revision,
    accountStatus: student.accountStatus,
    membershipStatus: student.membershipStatus ?? null,
    enrolments: enrolments
      .map((enrolment) => {
        const programme = structure.programme(enrolment.programmeId);
        return {
          id: enrolment.id,
          programmeId: enrolment.programmeId,
          programme: structure.programmeName(enrolment.programmeId),
          department: structure.department(programme?.departmentId)?.name ?? null,
          cohortYear: enrolment.cohortYear,
          status: enrolment.status,
          createdAt: enrolment.createdAt,
          identifiers: enrolment.identifiers,
          researchCase: cases.get(enrolment.id) ?? null,
        };
      })
      .sort((a, b) => b.cohortYear - a.cohortYear),
  };
}

export interface EligibleEnrolment {
  enrolmentId: string;
  studentId: string;
  studentName: string;
  programme: string;
  cohortYear: number;
}

/** Active enrolments without a research case yet: the choices for opening a case. */
export async function listEnrolmentsWithoutCase(institutionId: string): Promise<EligibleEnrolment[]> {
  const [rows, structure, cases] = await Promise.all([
    galeAll<BackendStudentRow>(STUDENTS.list, { institutionId, query: { status: 'active' } }),
    getAcademicStructure(institutionId),
    casesByEnrolment(institutionId),
  ]);
  return rows.flatMap((row) =>
    row.matchingEnrolments
      .filter((enrolment) => enrolment.status === 'active' && !cases.has(enrolment.id))
      .map((enrolment) => ({
        enrolmentId: enrolment.id,
        studentId: row.id,
        studentName: row.officialName,
        programme: structure.programmeName(enrolment.programmeId),
        cohortYear: enrolment.cohortYear,
      })),
  );
}

// ------------------------------------------------------------------ writes

export interface NewStudentInput {
  officialName: string;
  institutionalEmail: string;
  /** Programme the student is admitted to; the enrolment is created separately. */
  programmeId: string;
}

export interface CreatedStudent {
  id: string;
  officialName: string;
  accountStatus: string;
}

/**
 * Creates the student profile and sends the account invitation. Pass the same
 * idempotency key when retrying after an uncertain failure, so no second
 * invitation is sent.
 */
export const createStudent = (institutionId: string, input: NewStudentInput, idempotencyKey: string): Promise<CreatedStudent> =>
  gale<CreatedStudent>(STUDENTS.list, {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      mode: 'new',
      officialName: input.officialName.trim(),
      institutionalEmail: input.institutionalEmail.trim(),
      programmeId: input.programmeId,
    },
  });

export interface NewEnrolmentInput {
  programmeId: string;
  cohortYear: number;
  identifier?: { kind: IdentifierKind; value: string };
}

/** Creates a programme enrolment for an existing student profile. */
export const createEnrolment = (
  institutionId: string,
  studentId: string,
  input: NewEnrolmentInput,
  idempotencyKey: string,
): Promise<{ id: string }> =>
  gale<{ id: string }>(STUDENTS.enrolments(studentId), {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: {
      programmeId: input.programmeId,
      cohortYear: input.cohortYear,
      ...(input.identifier?.value.trim() ? { identifier: { kind: input.identifier.kind, value: input.identifier.value.trim() } } : {}),
    },
  });

/** True when the backend refused because student admission is switched off for this deployment. */
export const isAdmissionDisabled = (error: unknown): boolean => error instanceof ApiError && error.status === 503;

