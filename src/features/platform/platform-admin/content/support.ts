import type { AccessRequestStatus, TicketCategory, TicketStatus } from '@/shared/types/platform';

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  waiting: 'Waiting',
  escalated: 'Escalated',
  resolved: 'Resolved',
};

export const TICKET_CATEGORY_LABELS: Record<TicketCategory, string> = {
  technical: 'Technical Gale issue',
  academic: 'Academic / process',
  official_record: 'Official record',
  account: 'Account / access',
};

export const ACCESS_STATUS_LABELS: Record<AccessRequestStatus, string> = {
  pending: 'Pending tenant approval',
  active: 'Active',
  rejected: 'Rejected',
  expired: 'Expired',
  revoked: 'Revoked',
  ended: 'Ended early',
};

export const SUPPORT_TEXT = {
  title: 'Platform support',
  description: 'Cross-platform technical support operations without standing tenant data access.',
  metrics: {
    open: 'Open technical tickets',
    highBadge: (n: number) => `${n} high priority`,
    pending: 'Pending access requests',
    pendingBadge: 'Institution owned',
    expired: 'Access expired',
    expiredBadge: 'Last 7 days',
    active: 'Active elevations',
    activeBadge: (time: string) => `Expires ${time}`,
    activeNone: 'None active',
  },
  queueTitle: 'Technical support queue',
  governance: 'Access governance',
  boundaryTitle: 'Support boundary',
  boundaryText:
    'Viewing or escalating a ticket does not grant tenant data access. If private tenant data is needed, Platform Support must use the separate scoped temporary access workflow approved by the Institution Admin.',
  emptyTitle: 'No technical tickets',
  emptyText: 'Escalated technical issues from institutions appear here.',
  unassigned: 'Unassigned',
  highPriority: 'High priority',
} as const;

export const TICKET_TEXT = {
  subtitle: (shortName: string, category: string, owner: string) => `${shortName} · ${category} · ${owner}`,
  ownerPlatform: 'Platform Support owned',
  ownerInstitution: 'Institution owned',
  contextTitle: 'Technical context',
  reportedBy: (name: string, role: string) => `Reported by: ${name} (${role})`,
  symptom: (text: string) => `Symptom: ${text}`,
  tenant: (shortName: string, caseRef: string | null) => `Tenant: ${shortName}${caseRef ? ` · related case ref ${caseRef}` : ''}`,
  escalation: 'Escalation summary',
  noContent: 'No thesis content is shown in this platform-level ticket detail.',
  accessTitle: 'Tenant access',
  accessActive: 'Temporary access active',
  accessPending: 'Awaiting institution approval',
  accessNone: 'No tenant access',
  accessNoneText: 'Platform Support works from metadata and diagnostics unless the institution approves scoped access.',
  accessRequest: (reference: string) => `Request ${reference}`,
  accessApproved: (by: string) => `Approved by ${by}`,
  accessScope: (scope: string) => `Scope: ${scope}`,
  accessExpires: (time: string) => `Expires ${time}`,
  openAccess: 'Open access record',
  investigationTitle: 'Investigation',
  noInvestigation: 'No technical updates yet.',
  updatePlaceholder: 'Add technical update…',
  updateLabel: 'Technical update',
  send: 'Send update',
  sent: 'Update added',
  assignee: 'Assigned to',
  assign: 'Assign',
  assigned: (name: string) => `Assigned to ${name}`,
  conversation: 'Institution conversation',
} as const;

export const ACCESS_TEXT = {
  title: 'Support access governance',
  description: 'Cross-platform metadata for temporary tenant elevation; tenant approval remains institution-owned.',
  filters: { pending: 'Pending', active: 'Active', revoked: 'Revoked', expired: 'Expired' },
  activeUntil: (time: string) => `Active · expires ${time}`,
  view: 'View',
  ruleTitle: 'Governance rule',
  ruleText:
    'Platform Admin may oversee elevation metadata and platform audit, but approval or rejection for a tenant-data access request belongs to the tenant’s Institution Admin. Platform Support acts only within approved scope and duration.',
  emptyTitle: (label: string) => `No ${label.toLowerCase()} requests`,
  emptyText: 'Requests move between these lists as institutions decide and sessions run.',
  detailTitle: (reference: string) => `Access record ${reference}`,
  detail: {
    institution: 'Institution',
    requester: 'Requester',
    ticket: 'Related ticket',
    module: 'Module',
    case: 'Case or record',
    scope: 'Scope',
    duration: 'Duration',
    requested: 'Requested',
    decision: 'Decision',
    expires: 'Expires',
    reason: 'Reason',
  },
  minutes: (n: number) => (n >= 60 ? `${n / 60} ${n === 60 ? 'hour' : 'hours'}` : `${n} minutes`),
  pendingDecision: 'Awaiting Institution Admin',
  openTicket: 'Open ticket',
  close: 'Close',
} as const;
