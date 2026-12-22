import type { AuditEvent, Incident, Institution, PlatformService } from '@/shared/types/platform';

/** Every Operations Viewer destination. Built by the app from its route paths. */
export interface OperationsLinks {
  dashboard: string;
  institutions: string;
  institution: (institutionId: string) => string;
  health: string;
  incident: (incidentId: string) => string;
  audit: string;
  auditEvent: (eventId: string) => string;
  help: string;
}

export interface LinksProps {
  links: OperationsLinks;
}

/** Institution fields an operations viewer may see. Contact details are left out. */
export type InstitutionSummary = Pick<
  Institution,
  'id' | 'name' | 'shortName' | 'tenantKey' | 'region' | 'lifecycle' | 'pilot' | 'readiness' | 'health' | 'healthNote' | 'users' | 'researchCases' | 'createdAt' | 'history'
> & {
  adminActive: boolean;
  openTickets: number;
  /** True when loaded from the backend, which does not return usage, readiness or health per institution. */
  partial?: boolean;
};

export interface OperationsDashboard {
  total: number;
  byLifecycle: Record<Institution['lifecycle'], number>;
  users: number;
  researchCases: number;
  services: PlatformService[];
  activeIncidents: Incident[];
  attention: InstitutionSummary[];
  recentEvents: AuditEvent[];
  refreshedAt: string;
}
