import type { InstitutionReadiness, PilotDecision, ReadinessState } from '@/shared/types/platform';

/** Wording shared by Operations Viewer screens. */
export const OV_COMMON = {
  readOnly: 'Read only',
  view: 'View',
  close: 'Close',
  cancel: 'Cancel',
  yesterday: 'Yesterday',
  readOnlyTitle: 'This workspace is read only',
  readOnlyText:
    'Operations Viewers can see platform condition and summaries but cannot change institutions, users, incidents or support access. Ask a Platform Admin to make changes.',
  requestChange: 'Request a change',
  gotIt: 'Got it',
} as const;

export const READINESS_STATE_LABELS: Record<ReadinessState, string> = {
  configured: 'Configured',
  pending: 'Pending',
  needs_action: 'Needs action',
};

export const READINESS_ITEM_LABELS: Record<keyof InstitutionReadiness, string> = {
  academicStructure: 'Academic structure',
  workflowPolicy: 'Workflow & policy',
  branding: 'Branding & contacts',
};

export const DASHBOARD_TEXT = {
  title: 'Operations overview',
  description: 'Read-only view of platform condition and the institution portfolio.',
  metrics: {
    institutions: 'Institutions',
    users: 'Users',
    cases: 'Research cases',
    incidents: 'Active incidents',
  },
  noIncidents: 'None',
  portfolioTitle: 'Portfolio by lifecycle',
  attentionTitle: 'Needs attention',
  attentionEmpty: 'Every institution is healthy.',
  recentTitle: 'Recent platform events',
  allEvents: 'All events',
  export: 'Export summary',
  exportTitle: 'Export portfolio summary?',
  exportText: 'A CSV with institution names, lifecycle, health and usage counts will download. Contact details and academic data are not included.',
  exportConfirm: 'Download CSV',
  exported: 'Portfolio summary downloaded',
  exportFile: 'gale-portfolio-summary.csv',
  exportColumns: ['Institution', 'Short name', 'Lifecycle', 'Health', 'Users', 'Research cases', 'Open tickets'],
} as const;

export const INSTITUTIONS_TEXT = {
  title: 'Institutions',
  description: 'Read-only tenant portfolio. Lifecycle changes are made by Platform Admin.',
  search: 'Search name, short name or tenant key',
  lifecycleLabel: 'Lifecycle',
  lifecycle: 'All lifecycles',
  healthLabel: 'Service condition',
  health: 'All service conditions',
  users: (n: number) => `${n.toLocaleString()} ${n === 1 ? 'user' : 'users'}`,
  cases: (n: number) => `${n.toLocaleString()} ${n === 1 ? 'case' : 'cases'}`,
  emptyTitle: 'No institutions',
  emptyText: 'Institutions appear here once Platform Admin creates them.',
} as const;

export const INSTITUTION_TEXT = {
  profileTitle: 'Profile',
  fields: {
    tenantKey: 'Tenant key',
    region: 'Region',
    created: 'Created',
    admin: 'Institution admin',
    users: 'Users',
    cases: 'Research cases',
    tickets: 'Open support tickets',
  },
  adminActive: 'Activated',
  adminPending: 'Not yet activated',
  pilotTitle: 'Pilot window',
  pilotRange: 'Window',
  pilotDecision: 'Decision',
  pilotExtensions: 'Extensions',
  decisions: { none: 'Pending', converted: 'Converted', extended: 'Extended', ended: 'Ended' } satisfies Record<PilotDecision, string>,
  readinessTitle: 'Readiness',
  healthTitle: 'Health',
  historyTitle: 'Lifecycle history',
  historyEmpty: 'No lifecycle events yet.',
} as const;

export const HEALTH_TEXT = {
  title: 'Platform health',
  description: 'Read-only service condition and incidents.',
  refreshed: 'Status refreshed',
  incidentsTitle: 'Incidents',
  incidentStatus: 'Incident status',
  allIncidentStatuses: 'All incident statuses',
  incidentsEmpty: 'No incidents match this status.',
  incidentMeta: (service: string, started: string) => `${service} · started ${started}`,
  incidentBreadcrumb: 'Health',
  incidentDescription: 'Service incident · read only',
} as const;

export const AUDIT_TEXT = {
  title: 'Audit',
  description: 'Operational event summaries across the platform.',
  emptyTitle: 'No audit events',
  emptyText: 'Platform events will be recorded here.',
  note: 'Summaries only. Reasons and private context are visible to Platform Admin.',
  eventTitle: (reference: string) => `Audit event ${reference}`,
  eventDescription: 'Operational event summary.',
  restrictedTitle: 'Detail restricted',
  restrictedText: 'Reasons, notes and before/after values are not shown to Operations Viewers.',
} as const;
