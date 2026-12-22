import type { MfaState, PlatformRole, StaffState } from '@/shared/types/platform';

export const PLATFORM_ROLE_LABELS: Record<PlatformRole, string> = {
  PLATFORM_ADMIN: 'Platform Admin',
  PLATFORM_SUPPORT: 'Platform Support',
  OPERATIONS_VIEWER: 'Operations Viewer',
};

export const PLATFORM_ROLE_DESCRIPTIONS: Record<PlatformRole, string> = {
  PLATFORM_ADMIN: 'Manages tenant lifecycle, platform staff, platform settings and governance. No standing access to tenant academic content.',
  PLATFORM_SUPPORT: 'Can manage technical support operations and request scoped tenant access when needed; cannot change lifecycle, platform staff or platform settings.',
  OPERATIONS_VIEWER: 'Read-only operational visibility of institutions, service health and audit summaries. Cannot change anything.',
};

/** What changes when moving into each role. */
export const ROLE_IMPACT: Record<PlatformRole, string> = {
  PLATFORM_ADMIN: 'Grants lifecycle, staff and settings management. Sensitive actions still require re-authentication.',
  PLATFORM_SUPPORT: 'Grants ticket management and the ability to request scoped tenant access.',
  OPERATIONS_VIEWER: 'Removes ticket management and access-request capabilities; grants read-only operational visibility only.',
};

export const STAFF_STATE_LABELS: Record<StaffState, string> = { active: 'Active', invited: 'Invited', suspended: 'Suspended' };

export const MFA_LABELS: Record<MfaState, string> = { enabled: 'MFA enabled', not_enrolled: 'MFA not enrolled', reset_pending: 'MFA reset required' };

export const STAFF_TEXT = {
  title: 'Platform staff',
  description: 'COLTEK-controlled platform accounts and least-privilege platform roles.',
  invite: 'Invite staff',
  search: 'Search name or email',
  roleFilter: 'Role',
  stateFilter: 'Status',
  mfaFilter: 'MFA',
  allRoles: 'All roles',
  allStates: 'All statuses',
  allMfa: 'All MFA states',
  all: 'All',
  note: 'Platform roles are separately permissioned. Platform Support and Operations Viewer do not inherit Platform Admin capabilities.',
  emptyTitle: 'No platform staff',
  emptyText: 'Invite the first COLTEK operator.',
  you: 'You',
} as const;

export const INVITE_TEXT = {
  title: 'Invite platform staff',
  description: 'Create a COLTEK platform account using the minimum platform role required.',
  badge: 'No public registration',
  name: 'Full name',
  email: 'Email',
  emailPlaceholder: 'name@example.com',
  emailHint: 'The address this person will sign in with. Any provider works, such as Gmail or a company address.',
  emailHintDomains: (domains: string) => `The address this person will sign in with. Allowed domains: ${domains}.`,
  role: 'Platform role',
  expiry: 'Invitation expiry',
  expiryOptions: [24, 48, 168],
  defaultExpiry: 48,
  expiryLabel: (hours: number) => (hours % 24 === 0 && hours > 48 ? `${hours / 24} days` : `${hours} hours`),
  mfa: 'MFA requirement',
  mfaValue: 'Required',
  welcome: 'Welcome note',
  welcomePlaceholder: 'Optional note shown in the invitation',
  approvalReference: 'Approval reference',
  approvalReferenceHint: 'The reference on the written approval for this access, such as APR-2026-014.',
  reason: 'Reason',
  reasonPlaceholder: 'Why does this person need platform access?',
  leastPrivilege: 'Least privilege',
  note: 'The invited person sets a password and enrols in multi-factor authentication before any platform access activates.',
  submit: 'Send invitation',
  confirmTitle: 'Invite this platform operator?',
  confirmDescription: 'An invitation is sent to this email address. The role activates only after password setup and MFA enrolment.',
  confirmAction: 'Send invitation',
  sent: (name: string) => `Invitation sent to ${name}`,
  errors: {
    name: 'Enter the full name.',
    email: 'Enter a valid email address.',
    domain: (domains: string) => `Use an address on one of these domains: ${domains}.`,
    taken: 'A platform account already uses this email.',
    reference: 'Enter the approval reference, using letters, numbers and . / : - _ only.',
    reason: 'A reason is required.',
  },
} as const;

export const STAFF_DETAIL_TEXT = {
  subtitle: (role: string) => `COLTEK platform account · ${role}`,
  workEmail: 'Email',
  role: 'Platform role',
  state: 'Account state',
  mfa: 'MFA',
  lastAccess: 'Last access',
  never: 'Never signed in',
  createdBy: 'Created by',
  controls: 'Security controls',
  changeRole: 'Change role',
  suspend: 'Suspend account',
  reactivate: 'Reactivate account',
  resetMfa: 'Reset MFA',
  controlsNote: 'Sensitive changes require appropriate authorization and are audited.',
  ownAccount: 'You cannot change your own role, state or MFA from here.',
  activityTitle: 'Recent platform activity',
  noActivity: 'No platform activity yet.',
  attribution: 'Activity is attributed to this actual platform account; shared admin access, impersonation and anonymous support are not possible.',
} as const;

export const ROLE_CHANGE_TEXT = {
  title: 'Change platform role',
  description: 'Sensitive platform permission change with immediate effect and immutable audit.',
  badge: 'Re-auth required',
  current: 'Current role',
  next: 'New role',
  impact: 'Permission impact',
  reason: 'Reason',
  reasonPlaceholder: 'e.g. Role transition from active support duty to monitoring operations.',
  review: 'Review role change',
  sameRole: 'Choose a different role.',
  reasonRequired: 'A reason is required.',
  confirmTitle: 'Apply platform role change?',
  confirmDescription: 'The operator’s permissions change immediately. Platform Support and Operations Viewer never inherit Platform Admin powers by implication.',
  confirmAction: 'Apply role',
  done: (name: string, role: string) => `${name} is now ${role}`,
} as const;

export const STAFF_SUSPENSION_TEXT = {
  title: 'Platform account suspension',
  description: 'Security action for a COLTEK platform account; historical platform activity remains attributable.',
  badge: 'Suspended',
  summary: (date: string, reason: string) => `Suspended ${date} · reason: ${reason}`,
  effect: 'Active sessions ended at suspension. Prior support activity and audit attribution remain preserved.',
  reactivateTitle: 'Reactivate account',
  reactivateText: 'Restores sign-in using the account’s current platform role. A resolution note is required and suspension history remains immutable.',
  resolutionPlaceholder: 'e.g. Resolution: security review complete; access approved.',
  reactivate: 'Reactivate account',
  suspendTitle: 'Suspend platform account',
  suspendText: 'The account cannot sign in and all active sessions end. History stays attributable to this account.',
  reasonPlaceholder: 'e.g. Access review after role change',
  suspend: 'Suspend account',
  note: 'Reactivation does not restore any expired tenant support-access elevation. Those require fresh tenant approval.',
  required: 'A note is required.',
  confirmSuspend: {
    title: 'Suspend this platform account?',
    description: 'Suspension ends the user’s active platform sessions. Prior support activity and audit attribution remain preserved; expired tenant elevations are not restored on reactivation.',
    action: 'Suspend',
  },
  confirmReactivate: {
    title: 'Reactivate this platform account?',
    description: 'The account can sign in again with its current platform role. MFA is still required.',
    action: 'Reactivate',
  },
  suspended: (name: string) => `${name} suspended`,
  reactivated: (name: string) => `${name} reactivated`,
} as const;

export const MFA_RESET_TEXT = {
  title: 'Reset platform MFA',
  description: 'Invalidate current MFA enrolment and recovery material and require fresh setup at next sign-in.',
  badge: 'Sensitive security action',
  state: (mfa: string, lastSignIn: string) => `${mfa} · last successful sign-in ${lastSignIn}`,
  impactTitle: 'Reset impact',
  impactText:
    'Current MFA enrolment and recovery material will be invalidated. The user must complete fresh MFA setup before normal access resumes. The reset does not erase account history.',
  impactNote: 'Reason: authenticator device replaced after verified support request.',
  reauthTitle: 'Recent Platform Admin re-authorization required',
  reauthText: 'This protects a high-privilege identity-recovery action.',
  reason: 'Reason',
  reasonOptions: ['Authenticator device replaced', 'Device lost or stolen', 'Recovery codes exhausted'],
  submit: 'Confirm MFA reset',
  confirmTitle: 'Reset platform MFA?',
  confirmDescription: 'Current MFA enrolment and recovery material will be invalidated. The operator must complete fresh MFA setup at the next sign-in.',
  confirmAction: 'Reset MFA',
  done: (name: string) => `MFA reset for ${name}`,
  doneDetail: 'They will set up MFA again at their next sign-in.',
  alreadyPending: 'A reset is already pending. The operator sets up MFA again at their next sign-in.',
} as const;
