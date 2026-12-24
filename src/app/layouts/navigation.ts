import { PATHS } from '@/app/router/paths';
import type { RoleKey, SessionUser } from '@/shared/types/platform';
import {
  ACADEMIC_MENU,
  EXAMINER_MENU,
  flat,
  GRADUATE_SCHOOL_MENU,
  SHARED_ITEMS,
  STUDENT_MENU,
  toItems,
  type NavCatalogue,
  type NavItem,
  type NavSection,
} from './menus';

export type { NavItem, NavSection } from './menus';

/*
 * Collects every role's menu. Workspace menus live in ./menus, one file per
 * workspace, so each developer edits only their own file.
 */

/** Shared workspace items used by research, supervision and examination roles. */
export const NAV_ITEMS = {
  dashboard: { icon: 'dashboard', title: 'Dashboard', to: PATHS.platform.dashboard, domain: 'platform', primary: true, description: 'Your current stage, next actions and timing context at a glance.' },
  researchCases: { icon: 'researchCases', title: 'Research cases', to: PATHS.lifecycle.researchCases, domain: 'lifecycle', primary: true, description: 'Every active case with its stage, action owner and next step.' },
  reviews: { icon: 'reviews', title: 'Reviews', to: PATHS.examination.reviews, domain: 'examination', primary: true, description: 'Supervisor and examiner reviews awaiting a decision.' },
  notifications: SHARED_ITEMS.notifications,
  repository: { icon: 'repository', title: 'Repository', to: PATHS.examination.repository, domain: 'examination', description: 'Final, approved theses deposited to the institutional repository.' },
  support: SHARED_ITEMS.support,
  students: { icon: 'students', title: 'Students', to: PATHS.lifecycle.students, domain: 'lifecycle', description: 'Graduate students, programmes and research progress.' },
  externalAssignments: { icon: 'externalAssignments', title: 'External Assignments', to: PATHS.examination.externalAssignments, domain: 'examination', description: 'Theses assigned to external examiners.' },
  supervisors: { icon: 'supervisors', title: 'Supervisors', to: PATHS.lifecycle.supervisors, domain: 'lifecycle', description: 'Supervisory teams and their current workload.' },
  defenses: { icon: 'defenses', title: 'Defenses', to: PATHS.examination.defenses, domain: 'examination', description: 'Scheduled defenses, panels and outcomes.' },
  helpSupport: { icon: 'helpSupport', title: 'Help & support', to: PATHS.platform.helpSupport, domain: 'platform', description: 'Guides, request routing and your support requests.' },
} as const satisfies NavCatalogue;

/** Platform Admin workspace. */
const PLATFORM_ADMIN_ITEMS = {
  paDashboard: { icon: 'dashboard', title: 'Dashboard', to: PATHS.platformAdmin.dashboard, end: true, domain: 'platform', primary: true, description: 'Cross-institution platform operations and items that need attention.' },
  paInstitutions: { icon: 'institutions', title: 'Institutions', to: PATHS.platformAdmin.institutions, domain: 'platform', primary: true, description: 'Tenant lifecycle, pilot state and onboarding.' },
  paSupport: { icon: 'support', title: 'Support', to: PATHS.platformAdmin.support, domain: 'platform', primary: true, description: 'Technical support operations and support-access governance.' },
  paStaff: { icon: 'platform', title: 'Platform staff', to: PATHS.platformAdmin.staff, domain: 'platform', description: 'Operator accounts, platform roles and security controls.' },
  paHealth: { icon: 'health', title: 'Health', to: PATHS.platformAdmin.health, domain: 'platform', description: 'Service status and incidents.' },
  paAudit: { icon: 'audit', title: 'Audit', to: PATHS.platformAdmin.audit, domain: 'platform', primary: true, description: 'Platform administration and governance history.' },
  paSettings: { icon: 'settings', title: 'Settings', to: PATHS.platformAdmin.settings, domain: 'platform', description: 'Platform defaults for operators and support.' },
} as const satisfies NavCatalogue;

/** Institution Admin workspace. */
const INSTITUTION_ADMIN_ITEMS = {
  iaDashboard: { icon: 'dashboard', title: 'Dashboard', to: PATHS.institutionAdmin.dashboard, end: true, domain: 'platform', primary: true, description: 'Tenant governance queues and items that need review.' },
  iaUsers: { icon: 'users', title: 'Users', to: PATHS.institutionAdmin.users, domain: 'platform', primary: true, alsoActiveOn: [PATHS.institutionAdmin.profileChanges], description: 'Memberships, roles, scopes and account states.' },
  iaAcademicSetup: { icon: 'academicSetup', title: 'Academic setup', to: PATHS.institutionAdmin.academicSetup, domain: 'platform', primary: true, description: 'Schools, departments, programmes and academic years.' },
  iaWorkflows: { icon: 'workflow', title: 'Workflows', to: PATHS.institutionAdmin.workflows, domain: 'platform', description: 'Institution workflow and policy configuration.' },
  iaSupport: { icon: 'support', title: 'Support', to: PATHS.institutionAdmin.support, domain: 'platform', primary: true, description: 'Institution support and support-access approvals.' },
  iaAudit: { icon: 'audit', title: 'Audit', to: PATHS.institutionAdmin.audit, domain: 'platform', description: 'Privileged and governance activity history.' },
} as const satisfies NavCatalogue;

/** Platform Support workspace. */
const PLATFORM_SUPPORT_ITEMS = {
  psDashboard: { icon: 'dashboard', title: 'Dashboard', to: PATHS.platformSupport.dashboard, end: true, domain: 'platform', primary: true, description: 'Technical support work and scoped access sessions.' },
  psSupport: { icon: 'support', title: 'Support', to: PATHS.platformSupport.queue, domain: 'platform', primary: true, alsoActiveOn: [`${PATHS.platformSupport.dashboard}/access`], description: 'Technical support queue.' },
  psHealth: { icon: 'health', title: 'Health', to: PATHS.platformSupport.health, domain: 'platform', primary: true, description: 'Service status and incidents.' },
  psAudit: { icon: 'audit', title: 'Audit', to: PATHS.platformSupport.audit, domain: 'platform', primary: true, description: 'Support activity history.' },
} as const satisfies NavCatalogue;

/** Operations Viewer workspace (read only). */
const OPERATIONS_ITEMS = {
  ovDashboard: { icon: 'dashboard', title: 'Dashboard', to: PATHS.operations.dashboard, end: true, domain: 'platform', primary: true, description: 'Read-only platform visibility.' },
  ovInstitutions: { icon: 'institutions', title: 'Institutions', to: PATHS.operations.institutions, domain: 'platform', primary: true, description: 'Read-only tenant portfolio.' },
  ovHealth: { icon: 'health', title: 'Health', to: PATHS.operations.health, domain: 'platform', primary: true, description: 'Read-only service condition.' },
  ovAudit: { icon: 'audit', title: 'Audit', to: PATHS.operations.audit, domain: 'platform', primary: true, description: 'Read-only operational event summaries.' },
  ovHelp: { icon: 'helpSupport', title: 'Help & support', to: PATHS.operations.help, domain: 'platform', description: 'Help for the operations workspace.' },
} as const satisfies NavCatalogue;

/** Sidebar for research, supervision and examination roles. */
export const NAV_SECTIONS: NavSection[] = [
  { id: 'workspace', label: 'Workspace', items: toItems(NAV_ITEMS, ['dashboard', 'researchCases', 'reviews', 'notifications', 'repository', 'support']) },
  { id: 'management', label: 'Management', items: toItems(NAV_ITEMS, ['students', 'externalAssignments', 'supervisors', 'defenses']) },
  { id: 'help', label: 'Help', items: toItems(NAV_ITEMS, ['helpSupport']) },
];

const ROLE_SECTIONS: Partial<Record<RoleKey, NavSection[]>> = {
  PLATFORM_ADMIN: flat(toItems(PLATFORM_ADMIN_ITEMS, ['paDashboard', 'paInstitutions', 'paSupport', 'paStaff', 'paHealth', 'paAudit', 'paSettings'])),
  INSTITUTION_ADMIN: flat(toItems(INSTITUTION_ADMIN_ITEMS, ['iaDashboard', 'iaUsers', 'iaAcademicSetup', 'iaWorkflows', 'iaSupport', 'iaAudit'])),
  PLATFORM_SUPPORT: flat(toItems(PLATFORM_SUPPORT_ITEMS, ['psDashboard', 'psSupport', 'psHealth', 'psAudit'])),
  STUDENT: STUDENT_MENU,
  SUPERVISOR: ACADEMIC_MENU,
  HOD: ACADEMIC_MENU,
  EXAMINER: EXAMINER_MENU,
  GRADUATE_SCHOOL_OFFICER: GRADUATE_SCHOOL_MENU,
  OPERATIONS_VIEWER: flat(toItems(OPERATIONS_ITEMS, ['ovDashboard', 'ovInstitutions', 'ovHealth', 'ovAudit', 'ovHelp'])),
};

/** Where each role lands after sign-in. */
export const ROLE_HOME: Record<RoleKey, string> = {
  PLATFORM_ADMIN: PATHS.platformAdmin.dashboard,
  PLATFORM_SUPPORT: PATHS.platformSupport.dashboard,
  OPERATIONS_VIEWER: PATHS.operations.dashboard,
  INSTITUTION_ADMIN: PATHS.institutionAdmin.dashboard,
  STUDENT: PATHS.student.dashboard,
  SUPERVISOR: PATHS.academic.dashboard,
  HOD: PATHS.academic.dashboard,
  GRADUATE_SCHOOL_OFFICER: PATHS.graduateSchool.dashboard,
  EXAMINER: PATHS.examiner.dashboard,
};

/** Path prefixes each role may open. Roles without an entry use the shared workspace. */
export const ROLE_AREAS: Partial<Record<RoleKey, string>> = {
  PLATFORM_ADMIN: PATHS.platformAdmin.dashboard,
  PLATFORM_SUPPORT: PATHS.platformSupport.dashboard,
  OPERATIONS_VIEWER: PATHS.operations.dashboard,
  INSTITUTION_ADMIN: PATHS.institutionAdmin.dashboard,
  STUDENT: PATHS.student.dashboard,
  SUPERVISOR: PATHS.academic.dashboard,
  HOD: PATHS.academic.dashboard,
  EXAMINER: PATHS.examiner.dashboard,
  GRADUATE_SCHOOL_OFFICER: PATHS.graduateSchool.dashboard,
};

/** True when a path sits inside an area, e.g. "/app/student/cases" inside "/app/student". */
const isInArea = (path: string, area: string) => path === area || path.startsWith(`${area}/`);

/** Menu items that belong to the role's own area. Shared items such as Notifications are left out. */
export const areaItemsForRole = (role: RoleKey): NavItem[] => {
  const area = ROLE_AREAS[role];
  const items = sectionsForRole(role).flatMap((section) => section.items);
  return area ? items.filter((item) => isInArea(item.to, area)) : items;
};

export const sectionsForRole = (role: RoleKey): NavSection[] => ROLE_SECTIONS[role] ?? NAV_SECTIONS;

export const primaryItemsForRole = (role: RoleKey): NavItem[] =>
  sectionsForRole(role)
    .flatMap((section) => section.items)
    .filter((item) => item.primary);

/** True when the person's backend roles use this item. Mock sessions carry no access and see everything. */
export const canSeeItem = (user: SessionUser, item: NavItem): boolean =>
  !item.access || !user.access || item.access.some((key) => user.access?.roles.includes(key));

/** The role's menu, without items the person's backend roles do not use. */
export const sectionsForUser = (user: SessionUser): NavSection[] =>
  sectionsForRole(user.role)
    .map((section) => ({ ...section, items: section.items.filter((item) => canSeeItem(user, item)) }))
    .filter((section) => section.items.length > 0);

/** Bottom-navigation items for the person. */
export const primaryItemsForUser = (user: SessionUser): NavItem[] =>
  sectionsForUser(user)
    .flatMap((section) => section.items)
    .filter((item) => item.primary);

export const ALL_NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((section) => section.items);
export const PRIMARY_NAV_ITEMS: NavItem[] = ALL_NAV_ITEMS.filter((item) => item.primary);

/** Every role-specific item, used to reserve routes for screens not built yet. */
export const ROLE_NAV_ITEMS: NavItem[] = Object.values(ROLE_SECTIONS).flatMap((sections) =>
  sections.flatMap((section) => section.items),
);

export const navItemsForDomain = (domain: NavItem['domain']): NavItem[] =>
  ALL_NAV_ITEMS.filter((item) => item.domain === domain);

/** Help page for a role. The operations workspace has its own read-only help. */
export const helpPathForRole = (role: RoleKey): string =>
  role === 'OPERATIONS_VIEWER' ? PATHS.operations.help : PATHS.help.home;
