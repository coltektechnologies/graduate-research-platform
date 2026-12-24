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

/** Organisational unit a capability applies to. */
export type AccessScope =
  | { kind: 'institution' }
  | { kind: 'school' | 'department' | 'programme'; id: string };

/** One permission returned by the backend: the capability, the role that grants it and where it applies. */
export interface Capability {
  capability: string;
  role: string;
  scope: AccessScope;
  /** True when the capability also covers units below the scope. */
  descendants: boolean;
}

/** What the backend says this person may do in the current workspace. */
export interface AccessSummary {
  /** Backend role keys, e.g. "graduate_school_staff". */
  roles: string[];
  /** Institution capabilities with their role and scope. */
  capabilities: Capability[];
  /** Platform capability names, e.g. "platform.manage_staff". */
  platformCapabilities: string[];
}

/** A workspace the person can open, from GET /me/contexts or an examiner relationship. */
export interface WorkspaceOption {
  /** Stable id: "platform", "examiner" or "<institutionId>:<role>". */
  id: string;
  role: RoleKey;
  institutionId: string | null;
  /** Institution or operator name. */
  label: string;
}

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
  /** Backend roles and capabilities for the open workspace. Absent in mock mode. */
  access?: AccessSummary;
  /** Every workspace this person may switch to. Absent in mock mode. */
  workspaces?: WorkspaceOption[];
  /** Id of the open workspace, one of workspaces[].id. */
  workspaceId?: string;
}
