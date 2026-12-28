import type { AcademicYear, Department, Programme, School, SessionUser } from '@/shared/types/platform';
import * as live from '@/features/platform/institution-admin/api/live';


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
export const getAcademicOverview = (): Promise<AcademicOverview> =>
  live.getAcademicOverview();

/** Joins backend schools, departments and programmes into the views the screens use. */
const liveStructure = async () => {
  const [schools, departments, programmes] = await Promise.all([live.listSchools(), live.listDepartments(), live.listProgrammes()]);
  const names = new Map([...schools, ...departments].map((item) => [item.id, item.name]));
  return { schools, departments, programmes, nameOf: (id: string) => names.get(id) ?? '—' };
};

export const listSchools = (): Promise<SchoolView[]> =>
  liveStructure().then(({ schools, departments }) =>
        schools.map((school) => ({ ...school, departmentCount: departments.filter((department) => department.schoolId === school.id).length })),
      );

export const listDepartments = (): Promise<DepartmentView[]> =>
  liveStructure().then(({ departments, programmes, nameOf }) =>
        departments.map((department) => ({
          ...department,
          schoolName: nameOf(department.schoolId),
          programmeCount: programmes.filter((programme) => programme.departmentId === department.id).length,
        })),
      );

export const listProgrammes = (): Promise<ProgrammeView[]> =>
  liveStructure().then(({ programmes, nameOf }) => programmes.map((programme) => ({ ...programme, departmentName: nameOf(programme.departmentId) })));

export const getProgramme = (id: string): Promise<ProgrammeView> =>
  Promise.all([live.getProgramme(id), live.listDepartments()]).then(([programme, departments]) => ({
        ...programme,
        departmentName: departments.find((department) => department.id === programme.departmentId)?.name ?? '—',
      }));

export const listAcademicYears = (): Promise<AcademicYear[]> =>
  live.listAcademicYears();


export type SchoolInput = Pick<School, 'name' | 'code' | 'active'>;

export const saveSchool = (_user: SessionUser, input: SchoolInput, id?: string): Promise<School> =>
  live.listSchools().then((schools) => live.saveSchool(input, schools.find((school) => school.id === id)));

export type DepartmentInput = Pick<Department, 'name' | 'code' | 'schoolId' | 'active'>;

export const saveDepartment = (_user: SessionUser, input: DepartmentInput, id?: string): Promise<Department> =>
  live.listDepartments().then((departments) => live.saveDepartment(input, departments.find((department) => department.id === id)));

export type ProgrammeInput = Pick<Programme, 'name' | 'code' | 'level' | 'departmentId'>;

export const createProgramme = (_user: SessionUser, input: ProgrammeInput): Promise<Programme> =>
  live.createProgramme(input);

export type ProgrammeConfig = Pick<
  Programme,
  'active' | 'minimumSupervisors' | 'examinerCount' | 'supervisorCategories' | 'internalReviewRequirement' | 'correctionReviewDays'
>;

export const saveProgrammeConfig = (_user: SessionUser, id: string, config: ProgrammeConfig, expectedVersion: number): Promise<Programme> =>
  live.saveProgrammeConfig(id, config, expectedVersion);

export interface AcademicYearInput {
  name: string;
  start: string;
  end: string;
}

/** The backend checks for duplicates on create, so nothing is checked ahead of it. */
export const isAcademicYearTaken = (_name: string): boolean => false;

export const createAcademicYear = (_user: SessionUser, input: AcademicYearInput): Promise<AcademicYear> =>
  live.createAcademicYear(input);
