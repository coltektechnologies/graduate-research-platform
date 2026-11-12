import { PATHS } from '@/app/router/paths';
import type { RouteMeta } from '@/app/router/types';
import type { NavIconName } from '@/shared/components/icons';

export interface NavItem extends Required<Pick<RouteMeta, 'title' | 'domain'>> {
  id: NavIconName;
  to: string;
  description: string;
  /** Shown in the mobile bottom navigation (Figma: "Bottom nav for primary destinations"). */
  primary?: boolean;
}

/**
 * Navigation catalogue — single source for sidebar labels, icons, paths and
 * module route metadata. Labels follow the Figma "Sidebar Nav Item" set.
 */
export const NAV_ITEMS = {
  dashboard: { title: 'Dashboard', to: PATHS.platform.dashboard, domain: 'platform', primary: true, description: 'Your current stage, next actions and timing context at a glance.' },
  researchCases: { title: 'Research cases', to: PATHS.lifecycle.researchCases, domain: 'lifecycle', primary: true, description: 'Every active case with its stage, action owner and next step.' },
  reviews: { title: 'Reviews', to: PATHS.examination.reviews, domain: 'examination', primary: true, description: 'Supervisor and examiner reviews awaiting a decision.' },
  notifications: { title: 'Notifications', to: PATHS.platform.notifications, domain: 'platform', primary: true, description: 'Updates on submissions, reviews and deadlines.' },
  repository: { title: 'Repository', to: PATHS.examination.repository, domain: 'examination', description: 'Final, approved theses deposited to the institutional repository.' },
  support: { title: 'Support', to: PATHS.platform.support, domain: 'platform', description: 'Raise and track support requests.' },
  students: { title: 'Students', to: PATHS.lifecycle.students, domain: 'lifecycle', description: 'Graduate students, programmes and research progress.' },
  externalAssignments: { title: 'External Assignments', to: PATHS.examination.externalAssignments, domain: 'examination', description: 'Theses assigned to external examiners.' },
  supervisors: { title: 'Supervisors', to: PATHS.lifecycle.supervisors, domain: 'lifecycle', description: 'Supervisory teams and their current workload.' },
  defenses: { title: 'Defenses', to: PATHS.examination.defenses, domain: 'examination', description: 'Scheduled defenses, panels and outcomes.' },
  administration: { title: 'Administration', to: PATHS.platform.administration, domain: 'platform', description: 'Institution-level configuration and oversight.' },
  users: { title: 'Users', to: PATHS.platform.users, domain: 'platform', description: 'Accounts, roles and access.' },
  academicSetup: { title: 'Academic setup', to: PATHS.platform.academicSetup, domain: 'platform', description: 'Schools, departments, programmes and academic years.' },
  workflow: { title: 'Workflows', to: PATHS.platform.workflow, domain: 'platform', description: 'Stages, approvals and routing rules for research cases.' },
  audit: { title: 'Audit', to: PATHS.platform.audit, domain: 'platform', description: 'A traceable record of every consequential action.' },
  institutions: { title: 'Institutions', to: PATHS.platform.institutions, domain: 'platform', description: 'Institutions onboarded to the platform.' },
  platform: { title: 'Platform staff', to: PATHS.platform.platform, domain: 'platform', description: 'Platform administrators and support staff.' },
  health: { title: 'Health', to: PATHS.platform.health, domain: 'platform', description: 'Service status and operational health.' },
  settings: { title: 'Settings', to: PATHS.platform.settings, domain: 'platform', description: 'Personal preferences, appearance and notifications.' },
  helpSupport: { title: 'Help & support', to: PATHS.platform.helpSupport, domain: 'platform', description: 'Guides, FAQs and contact options.' },
} as const satisfies Record<NavIconName, Omit<NavItem, 'id'>>;

const toItem = (id: NavIconName): NavItem => ({ id, ...NAV_ITEMS[id] });

export interface NavSection {
  id: string;
  label: string;
  items: NavItem[];
}

/** Sidebar grouping (mirrors the three Figma icon groups). Filter per role later. */
export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    items: (['dashboard', 'researchCases', 'reviews', 'notifications', 'repository', 'support', 'students', 'externalAssignments'] as const).map(toItem),
  },
  {
    id: 'management',
    label: 'Management',
    items: (['supervisors', 'defenses', 'administration', 'users', 'academicSetup', 'workflow', 'audit', 'institutions'] as const).map(toItem),
  },
  {
    id: 'platform',
    label: 'Platform',
    items: (['platform', 'health', 'settings', 'helpSupport'] as const).map(toItem),
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((section) => section.items);
export const PRIMARY_NAV_ITEMS: NavItem[] = ALL_NAV_ITEMS.filter((item) => item.primary);

export const navItemsForDomain = (domain: NavItem['domain']): NavItem[] =>
  ALL_NAV_ITEMS.filter((item) => item.domain === domain);
