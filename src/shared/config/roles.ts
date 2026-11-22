import type { RoleKey, RoleScope } from '@/shared/types/platform';

export interface RoleConfig {
  label: string;
  scope: RoleScope;
  /** Workspace name shown under the product mark in the sidebar. */
  workspaceLabel: string;
}

/** Display names and scope for every role. */
export const ROLE_CONFIG: Record<RoleKey, RoleConfig> = {
  PLATFORM_ADMIN: { label: 'Platform Admin', scope: 'platform', workspaceLabel: 'Platform admin' },
  PLATFORM_SUPPORT: { label: 'Platform Support', scope: 'platform', workspaceLabel: 'Platform support' },
  OPERATIONS_VIEWER: { label: 'Operations Viewer', scope: 'platform', workspaceLabel: 'Operations viewer' },
  INSTITUTION_ADMIN: { label: 'Institution Admin', scope: 'tenant', workspaceLabel: 'Institution admin' },
  STUDENT: { label: 'Student', scope: 'tenant', workspaceLabel: 'Research workspace' },
  SUPERVISOR: { label: 'Supervisor', scope: 'tenant', workspaceLabel: 'Supervision workspace' },
  HOD: { label: 'Head of Department', scope: 'tenant', workspaceLabel: 'Department workspace' },
  GRADUATE_SCHOOL_OFFICER: { label: 'Graduate School Officer', scope: 'tenant', workspaceLabel: 'Graduate school' },
  EXAMINER: { label: 'Examiner', scope: 'tenant', workspaceLabel: 'Examiner workspace' },
};

export const roleLabel = (role: RoleKey): string => ROLE_CONFIG[role].label;
export const isPlatformRole = (role: RoleKey): boolean => ROLE_CONFIG[role].scope === 'platform';
