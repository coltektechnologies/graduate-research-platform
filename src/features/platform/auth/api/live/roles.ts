import type { RoleKey } from '@/shared/types/platform';

/*
 * Backend role keys mapped to the workspace each one opens. When a person
 * holds several roles, the first match in ROLE_PRIORITY decides the workspace.
 * Keys not listed here open no workspace of their own.
 */

const PLATFORM_ROLES: Record<string, RoleKey> = {
  platform_admin: 'PLATFORM_ADMIN',
  platform_support: 'PLATFORM_SUPPORT',
  operations_viewer: 'OPERATIONS_VIEWER',
};

const INSTITUTION_ROLES: Record<string, RoleKey> = {
  institution_admin: 'INSTITUTION_ADMIN',
  graduate_school_admin: 'GRADUATE_SCHOOL_OFFICER',
  graduate_school_staff: 'GRADUATE_SCHOOL_OFFICER',
  graduate_school_management: 'GRADUATE_SCHOOL_OFFICER',
  head_of_department: 'HOD',
  hod: 'HOD',
  supervisor: 'SUPERVISOR',
  supervisor_primary: 'SUPERVISOR',
  supervisor_co_supervisor: 'SUPERVISOR',
  external_examiner: 'EXAMINER',
  examiner: 'EXAMINER',
  student: 'STUDENT',
};

const ROLE_PRIORITY: readonly RoleKey[] = [
  'PLATFORM_ADMIN',
  'PLATFORM_SUPPORT',
  'OPERATIONS_VIEWER',
  'INSTITUTION_ADMIN',
  'GRADUATE_SCHOOL_OFFICER',
  'HOD',
  'SUPERVISOR',
  'EXAMINER',
  'STUDENT',
];

const pick = (keys: readonly string[], table: Record<string, RoleKey>): RoleKey | null => {
  const roles = new Set(keys.map((key) => table[key]).filter((role): role is RoleKey => Boolean(role)));
  return ROLE_PRIORITY.find((role) => roles.has(role)) ?? null;
};

export const platformRoleFor = (keys: readonly string[]): RoleKey | null => pick(keys, PLATFORM_ROLES);

export const institutionRoleFor = (keys: readonly string[]): RoleKey | null => pick(keys, INSTITUTION_ROLES);
