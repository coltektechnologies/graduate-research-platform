import type { BadgeTone } from '@/shared/components/ui';
import type { AccessRequestStatus, AuditCategory, HealthSignal, InstitutionLifecycle, IncidentState, ServiceState, TicketArea, TicketCategory, TicketPriority, TicketStatus } from '@/shared/types/platform';

export const SERVICE_STATE_LABELS: Record<ServiceState, string> = {
  operational: 'Operational',
  degraded: 'Degraded',
  outage: 'Outage',
};

export const SERVICE_TONES: Record<ServiceState, BadgeTone> = { operational: 'success', degraded: 'warning', outage: 'danger' };

export const INCIDENT_STATE_LABELS: Record<IncidentState, string> = {
  investigating: 'Investigating',
  mitigating: 'Mitigation in progress',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
};

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  new: 'New',
  assigned: 'Assigned',
  in_progress: 'In progress',
  awaiting_institution: 'Awaiting institution',
  awaiting_access: 'Awaiting support access',
  resolved: 'Resolved',
  closed: 'Closed',
};

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: 'Low',
  normal: 'Normal',
  high: 'High',
  critical: 'Critical',
};

export const TICKET_AREA_LABELS: Record<TicketArea, string> = {
  account: 'Account',
  permissions: 'Permissions',
  academic_workflows: 'Academic workflows',
  defense: 'Defense',
  repository: 'Repository',
  notifications: 'Notifications',
  integrations: 'Integrations',
  performance: 'Performance',
  other: 'Other',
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

export const LIFECYCLE_LABELS: Record<InstitutionLifecycle, string> = {
  onboarding: 'Onboarding',
  pilot: 'Pilot',
  active: 'Active',
  suspended: 'Suspended',
  closed: 'Closed',
};

export const HEALTH_SIGNAL_LABELS: Record<HealthSignal, string> = {
  healthy: 'Healthy',
  attention: 'Needs attention',
  degraded: 'Degraded',
};

export const AUDIT_CATEGORY_LABELS: Record<AuditCategory, string> = {
  lifecycle: 'Lifecycle',
  support: 'Support',
  security: 'Security',
  config: 'Config',
  user: 'User',
  session: 'Session',
  incident: 'Incident',
};

/** Default wording for the shared health, incident and audit views. */
export const PLATFORM_VIEW_TEXT = {
  health: {
    statusLabel: 'Gale platform status',
    allOperational: 'All services operational',
    degraded: (count: number) => `Operational with ${count} degraded ${count === 1 ? 'service' : 'services'}`,
    outage: (count: number) => `${count} ${count === 1 ? 'service is' : 'services are'} unavailable`,
    refreshed: (time: string) => `Last refreshed ${time} GMT`,
    refresh: 'Refresh',
    availability: (value: string) => `30-day availability ${value}`,
    details: 'Open details',
    activeIncidents: 'Active incidents',
    noIncidents: 'No active incidents.',
    viewIncident: 'View incident',
  },
  incident: {
    impactTitle: 'Impact',
    started: (time: string, detection: string) => `Started ${time} · ${detection.toLowerCase()}`,
    affected: (count: number) => `Affected institutions: ${count}`,
    timeline: 'Incident timeline',
    context: 'Affected context',
    institutions: (n: number) => `Institutions: ${n}`,
    failed: (n: number) => `Failed deliveries: ${n}`,
    tickets: (n: number) => `Linked support tickets: ${n}`,
    noDataLoss: 'No data loss indicated',
    diagnostics: 'Platform tenant diagnostics only; private tenant content is not displayed here.',
  },
  audit: {
    view: 'View event',
    immutable: 'This audit event is immutable.',
    context: 'Event context',
    fields: {
      actor: 'Actor',
      role: 'Role',
      timestamp: 'Timestamp',
      target: 'Target',
      institution: 'Institution',
      action: 'Action',
      reason: 'Reason',
      result: 'Result',
    },
  },
  auditList: {
    search: 'Search actor, action or target',
    action: 'Action',
    allActions: 'All actions',
    actor: 'Actor',
    allActors: 'All actors',
    tenant: 'Tenant',
    allTenants: 'All tenants',
    date: 'Date',
    dates: { all: 'Any time', today: 'Today', week: 'Last 7 days', month: 'Last 30 days', custom: 'Custom range' },
    from: 'From',
    to: 'To',
    yesterday: 'Yesterday',
  },
  session: {
    remaining: 'Time remaining',
    ended: 'Session ended',
    clock: (minutes: number, seconds: number) => `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
  },
} as const;
