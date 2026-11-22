import type { RoleKey } from './session';

/** Roles held by COLTEK operator accounts. */
export type PlatformRole = Extract<RoleKey, 'PLATFORM_ADMIN' | 'PLATFORM_SUPPORT' | 'OPERATIONS_VIEWER'>;

export type StaffState = 'active' | 'invited' | 'suspended';

export type MfaState = 'enabled' | 'not_enrolled' | 'reset_pending';

export interface ActivityEntry {
  id: string;
  at: string;
  text: string;
}

export interface PlatformStaff {
  id: string;
  name: string;
  email: string;
  role: PlatformRole;
  state: StaffState;
  mfa: MfaState;
  createdAt: string;
  createdBy: string;
  lastActiveAt: string | null;
  suspension: { at: string; reason: string; by: string } | null;
  activity: ActivityEntry[];
  version: number;
}

export type TicketCategory = 'technical' | 'academic' | 'official_record' | 'account';
export type TicketStatus = 'new' | 'assigned' | 'in_progress' | 'awaiting_institution' | 'awaiting_access' | 'resolved' | 'closed';
export type TicketOwner = 'institution' | 'platform';
export type TicketPriority = 'low' | 'normal' | 'high' | 'critical';
export type TicketArea =
  | 'account'
  | 'permissions'
  | 'academic_workflows'
  | 'defense'
  | 'repository'
  | 'notifications'
  | 'integrations'
  | 'performance'
  | 'other';

export interface TicketMessage {
  id: string;
  at: string;
  author: string;
  authorRole: string;
  body: string;
}

export interface SupportTicket {
  id: string;
  reference: string;
  institutionId: string;
  title: string;
  summary: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  owner: TicketOwner;
  assignee: string | null;
  reportedBy: string;
  reportedByRole: string;
  area: TicketArea;
  module: string;
  caseRef: string | null;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
  investigation: ActivityEntry[];
  escalationSummary: string | null;
  resolutionNote: string | null;
  version: number;
}

export type AccessRequestStatus = 'pending' | 'active' | 'rejected' | 'expired' | 'revoked' | 'ended';

export interface SupportAccessRequest {
  id: string;
  reference: string;
  ticketId: string;
  institutionId: string;
  requesterId: string;
  requesterName: string;
  module: string;
  caseRef: string;
  scope: string;
  reason: string;
  durationMinutes: number;
  status: AccessRequestStatus;
  requestedAt: string;
  decidedAt: string | null;
  decidedBy: string | null;
  decisionNote: string | null;
  activatedAt: string | null;
  expiresAt: string | null;
  endedAt: string | null;
  activity: ActivityEntry[];
}

export type ServiceState = 'operational' | 'degraded' | 'outage';

export interface PlatformService {
  id: string;
  name: string;
  state: ServiceState;
  availability: string;
  incidentId: string | null;
}

export type IncidentState = 'investigating' | 'mitigating' | 'monitoring' | 'resolved';

export interface Incident {
  id: string;
  reference: string;
  serviceId: string;
  title: string;
  state: IncidentState;
  startedAt: string;
  detection: string;
  impact: string;
  userImpact: string;
  affectedInstitutions: number;
  failedDeliveries: number;
  linkedTickets: number;
  timeline: ActivityEntry[];
  resolvedAt: string | null;
}

export type AuditCategory = 'lifecycle' | 'support' | 'security' | 'config' | 'user' | 'session' | 'incident';

/** Who can see an event: platform operators, or the owning institution. */
export type AuditScope = 'platform' | 'tenant';

export interface AuditEvent {
  id: string;
  reference: string;
  at: string;
  actorName: string;
  actorRole: string;
  action: string;
  summary: string;
  targetLabel: string;
  institutionId: string | null;
  institutionName: string | null;
  category: AuditCategory;
  scope: AuditScope;
  reason: string | null;
  result: string;
  context: string[];
}

export interface PlatformSettings {
  security: {
    platformMfa: 'required';
    reauthWindowMinutes: number;
    staffInviteExpiryHours: number;
    suspensionBehaviour: 'end_sessions' | 'keep_sessions';
  };
  supportElevation: {
    standingTenantAccess: 'not_permitted';
    tenantApproval: 'required';
    maxDurationHours: number;
    extension: 'new_request' | 'extend_in_place';
    auditAttribution: 'actual_account';
  };
  routing: {
    academicOwner: 'institution';
    technicalEscalation: 'platform_support';
    sharedInbox: string;
  };
  operatorContacts: {
    supportEmail: string;
    securityEmail: string;
    escalationHours: string;
  };
  systemBehaviour: {
    pilotReminderDays: number;
    invitationExpiryHours: number;
  };
  version: number;
}
