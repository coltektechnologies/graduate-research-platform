import { ENDPOINTS, galeAll } from '@/shared/api';

/*
 * Academic structure names for the selected institution. Student, enrolment
 * and case rows carry only programme / department UUIDs, so screens look the
 * names up here. Rows are limited to what the person's scope allows, and are
 * cached for a few minutes per institution.
 */

const IA = ENDPOINTS.platform.institutionAdmin;
const CACHE_MS = 5 * 60 * 1000;

export interface Programme {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  qualificationLevel: string;
  requiredSupervisorCount: number | null;
  status: 'active' | 'deactivated';
}

export interface Department {
  id: string;
  code: string;
  name: string;
  schoolId: string;
  status: 'active' | 'deactivated';
}

export interface School {
  id: string;
  code: string;
  name: string;
  status: 'active' | 'deactivated';
}

export interface AcademicStructure {
  programmes: Programme[];
  departments: Department[];
  schools: School[];
  programme: (id: string | null | undefined) => Programme | undefined;
  department: (id: string | null | undefined) => Department | undefined;
  school: (id: string | null | undefined) => School | undefined;
  /** Programme name, or a short placeholder when it is outside the person's scope. */
  programmeName: (id: string | null | undefined) => string;
}

const UNKNOWN = 'Programme not in your scope';

const cache = new Map<string, { at: number; value: Promise<AcademicStructure> }>();

/** Reads a list, or an empty list when this person may not read it. */
const readOrEmpty = <T>(path: string, institutionId: string): Promise<T[]> =>
  galeAll<T>(path, { institutionId }).catch(() => []);

async function load(institutionId: string): Promise<AcademicStructure> {
  const [programmes, departments, schools] = await Promise.all([
    readOrEmpty<Programme>(IA.programmes(institutionId), institutionId),
    readOrEmpty<Department>(IA.departments(institutionId), institutionId),
    readOrEmpty<School>(IA.schools(institutionId), institutionId),
  ]);
  const byId = <T extends { id: string }>(rows: T[]) => new Map(rows.map((row) => [row.id, row]));
  const programmeMap = byId(programmes);
  const departmentMap = byId(departments);
  const schoolMap = byId(schools);
  const find = <T>(map: Map<string, T>) => (id: string | null | undefined) => (id ? map.get(id) : undefined);
  return {
    programmes,
    departments,
    schools,
    programme: find(programmeMap),
    department: find(departmentMap),
    school: find(schoolMap),
    programmeName: (id) => (id ? (programmeMap.get(id)?.name ?? UNKNOWN) : UNKNOWN),
  };
}

/** Academic structure for the institution, from cache when recent. */
export function getAcademicStructure(institutionId: string): Promise<AcademicStructure> {
  const hit = cache.get(institutionId);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;
  const value = load(institutionId);
  cache.set(institutionId, { at: Date.now(), value });
  value.catch(() => cache.delete(institutionId));
  return value;
}

/** Forget cached names, e.g. after the institution changes its structure. */
export const clearAcademicStructure = (): void => cache.clear();
