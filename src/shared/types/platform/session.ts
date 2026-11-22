/** Roles a signed-in user can hold. */
export const ROLE_KEYS = [
  'PLATFORM_ADMIN',
  'PLATFORM_SUPPORT',
  'OPERATIONS_VIEWER',
  'INSTITUTION_ADMIN',
  'STUDENT',
  'SUPERVISOR',
  'HOD',
  'GRADUATE_SCHOOL_OFFICER',
  'EXAMINER',
] as const;

export type RoleKey = (typeof ROLE_KEYS)[number];

/** Platform roles belong to the operator; tenant roles belong to an institution. */
export type RoleScope = 'platform' | 'tenant';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: RoleKey;
  /** Short context shown beside the role, e.g. "UENR" or "COLTEK". */
  context: string;
  institutionId: string | null;
  avatarUrl: string | null;
  unreadNotifications: number;
  mfaEnabled: boolean;
  /** Academic context chosen for this session, when the user has more than one. */
  activeContextId?: string | null;
}
