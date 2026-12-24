import type { RoleKey } from '@/shared/types/platform';

/*
 * Backend role keys (GET /me/contexts roles[].key) mapped to the workspace each
 * one opens. The keys come from the published contract. Students, supervisors
 * and external examiners have no membership role: the backend recognises them
 * through their research case, supervision or examination relationship, so
 * they are resolved separately in session.ts.
 */

const PLATFORM_ROLES: Record<string, RoleKey> = {
  platform_admin: 'PLATFORM_ADMIN',
  platform_support: 'PLATFORM_SUPPORT',
  operations_viewer: 'OPERATIONS_VIEWER',
};

/**
 * Institution roles. Every officer role opens the Graduate School workspace;
 * its menu then shows only the areas that role works in (see menus/access.ts).
 */
const INSTITUTION_ROLES: Record<string, RoleKey> = {
  institution_admin: 'INSTITUTION_ADMIN',
  graduate_school_admin: 'GRADUATE_SCHOOL_OFFICER',
  graduate_school_staff: 'GRADUATE_SCHOOL_OFFICER',
  graduate_school_management: 'GRADUATE_SCHOOL_OFFICER',
  academic_coordinator: 'GRADUATE_SCHOOL_OFFICER',
  title_amendment_finalizer: 'GRADUATE_SCHOOL_OFFICER',
  academic_final_approver: 'GRADUATE_SCHOOL_OFFICER',
  repository_officer: 'GRADUATE_SCHOOL_OFFICER',
  hold_manager: 'GRADUATE_SCHOOL_OFFICER',
  graduation_officer: 'GRADUATE_SCHOOL_OFFICER',
  report_exporter: 'GRADUATE_SCHOOL_OFFICER',
  support_handler: 'GRADUATE_SCHOOL_OFFICER',
  academic_directory_reader: 'GRADUATE_SCHOOL_OFFICER',
  submission_validation_queue_reader: 'GRADUATE_SCHOOL_OFFICER',
};

/** Order used to pick the default workspace when several are available. */
export const ROLE_PRIORITY: readonly RoleKey[] = [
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

const distinct = (keys: readonly string[], table: Record<string, RoleKey>): RoleKey[] => {
  const roles = new Set(keys.map((key) => table[key]).filter((role): role is RoleKey => Boolean(role)));
  return ROLE_PRIORITY.filter((role) => roles.has(role));
};

/** The platform workspace for these platform role keys, or null. */
export const platformRoleFor = (keys: readonly string[]): RoleKey | null => distinct(keys, PLATFORM_ROLES)[0] ?? null;

/** Every institution workspace these membership role keys open, highest priority first. */
export const institutionWorkspacesFor = (keys: readonly string[]): RoleKey[] => distinct(keys, INSTITUTION_ROLES);
