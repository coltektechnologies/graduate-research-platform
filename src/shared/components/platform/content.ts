import type { BadgeTone } from '@/shared/components/ui';
import type { AuditCategory, IncidentState, ServiceState } from '@/shared/types/platform';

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
} as const;
