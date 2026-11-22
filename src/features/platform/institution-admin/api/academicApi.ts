import { roleLabel } from '@/shared/config/roles';
import type { AcademicYear, Department, Programme, School, SessionUser } from '@/shared/types/platform';
import {
  academicYearsTable,
  createId,
  departmentsTable,
  institutionsTable,
  mockMutation,
  mockQuery,
  programmesTable,
  recordAudit,
  schoolsTable,
} from '@/mocks';

export interface SchoolView extends School {
  departmentCount: number;
}

export interface DepartmentView extends Department {
  schoolName: string;
  programmeCount: number;
}

export interface ProgrammeView extends Programme {
  departmentName: string;
}

export interface AcademicOverview {
  schools: { total: number; active: number };
  departments: { total: number; schools: number };
  programmes: { total: number; active: number; levels: number };
  years: { total: number; current: string };
}

const auditConfig = (user: SessionUser, action: string, target: string, summary: string) =>
  recordAudit({
    actorName: user.name,
    actorRole: roleLabel(user.role),
    action,
    summary,
    targetLabel: target,
    institutionId: user.institutionId,
    institutionName: user.institutionId ? (institutionsTable.find(user.institutionId)?.name ?? null) : null,
    category: 'config',
    scope: 'tenant',
  });

const schoolName = (id: string) => schoolsTable.find(id)?.name ?? '—';
const departmentName = (id: string) => departmentsTable.find(id)?.name ?? '—';

export const toProgrammeView = (programme: Programme): ProgrammeView => ({ ...programme, departmentName: departmentName(programme.departmentId) });

export const getAcademicOverview = (): Promise<AcademicOverview> =>
  mockQuery(() => {
    const schools = schoolsTable.list();
    const programmes = programmesTable.list();
    return {
      schools: { total: schools.length, active: schools.filter((item) => item.active).length },
      departments: { total: departmentsTable.list().length, schools: schools.length },
      programmes: { total: programmes.length, active: programmes.filter((item) => item.active).length, levels: new Set(programmes.map((item) => item.level)).size },
      years: { total: academicYearsTable.list().length, current: academicYearsTable.list().find((year) => year.status === 'current')?.name ?? '—' },
    };
  });

export const listSchools = (): Promise<SchoolView[]> =>
  mockQuery(
    () =>
      schoolsTable.list().map((school) => ({
        ...school,
        departmentCount: departmentsTable.list().filter((department) => department.schoolId === school.id).length,
      })),
    { empty: () => [] },
  );

export const listDepartments = (): Promise<DepartmentView[]> =>
  mockQuery(
    () =>
      departmentsTable.list().map((department) => ({
        ...department,
        schoolName: schoolName(department.schoolId),
        programmeCount: programmesTable.list().filter((programme) => programme.departmentId === department.id).length,
      })),
    { empty: () => [] },
  );

export const listProgrammes = (): Promise<ProgrammeView[]> => mockQuery(() => programmesTable.list().map(toProgrammeView), { empty: () => [] });

export const getProgramme = (id: string): Promise<ProgrammeView> => mockQuery(() => toProgrammeView(programmesTable.get(id)));

export const listAcademicYears = (): Promise<AcademicYear[]> =>
  mockQuery(() => academicYearsTable.list().sort((a, b) => b.start.localeCompare(a.start)), { empty: () => [] });

/** Department and school choices for forms. */
export const academicOptions = () => ({
  schools: schoolsTable.list(),
  departments: departmentsTable.list(),
});

export type SchoolInput = Pick<School, 'name' | 'code' | 'active'>;

export const saveSchool = (user: SessionUser, input: SchoolInput, id?: string): Promise<School> =>
  mockMutation(() => {
    const saved = id ? schoolsTable.update(id, input) : schoolsTable.insert({ id: createId('sch'), ...input });
    auditConfig(user, id ? 'School updated' : 'School added', saved.name, `${saved.code} · ${saved.active ? 'active' : 'inactive'}`);
    return saved;
  });

export type DepartmentInput = Pick<Department, 'name' | 'code' | 'schoolId' | 'active'>;

export const saveDepartment = (user: SessionUser, input: DepartmentInput, id?: string): Promise<Department> =>
  mockMutation(() => {
    const saved = id ? departmentsTable.update(id, input) : departmentsTable.insert({ id: createId('dep'), ...input });
    auditConfig(user, id ? 'Department updated' : 'Department added', saved.name, `${schoolName(saved.schoolId)} · ${saved.code}`);
    return saved;
  });

export type ProgrammeInput = Pick<Programme, 'name' | 'code' | 'level' | 'departmentId'>;

export const createProgramme = (user: SessionUser, input: ProgrammeInput): Promise<Programme> =>
  mockMutation(() => {
    const created = programmesTable.insert({
      id: createId('prg'),
      ...input,
      active: true,
      minimumSupervisors: 0,
      supervisorCategories: [],
      internalReviewRequirement: 'all_reviewers',
      correctionReviewDays: 14,
      version: 1,
    });
    auditConfig(user, 'Programme added', created.name, `${created.level} · ${departmentName(created.departmentId)}`);
    return created;
  });

export type ProgrammeConfig = Pick<Programme, 'active' | 'minimumSupervisors' | 'supervisorCategories' | 'internalReviewRequirement' | 'correctionReviewDays'>;

export const saveProgrammeConfig = (user: SessionUser, id: string, config: ProgrammeConfig, expectedVersion: number): Promise<Programme> =>
  mockMutation(
    () => {
      const saved = programmesTable.update(id, (current) => ({ ...config, version: current.version + 1 }));
      auditConfig(user, 'Programme configuration changed', saved.name, `Supervisors: ${saved.minimumSupervisors} · review ${saved.correctionReviewDays} days`);
      return saved;
    },
    { expectedVersion, currentVersion: () => programmesTable.get(id).version },
  );

export interface AcademicYearInput {
  name: string;
  start: string;
  end: string;
}

export const isAcademicYearTaken = (name: string): boolean => academicYearsTable.list().some((year) => year.name === name.trim());

export const createAcademicYear = (user: SessionUser, input: AcademicYearInput): Promise<AcademicYear> =>
  mockMutation(() => {
    const start = new Date(input.start);
    const end = new Date(input.end);
    const middle = new Date((start.getTime() + end.getTime()) / 2);
    const created = academicYearsTable.insert({
      id: createId('ay'),
      name: input.name.trim(),
      start: start.toISOString(),
      end: end.toISOString(),
      status: 'upcoming',
      terms: [
        { name: 'Semester 1', start: start.toISOString(), end: middle.toISOString() },
        { name: 'Semester 2', start: middle.toISOString(), end: end.toISOString() },
      ],
    });
    auditConfig(user, 'Academic year added', created.name, 'Two semesters');
    return created;
  });
