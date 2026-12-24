import type { Incident, PlatformService } from '@/shared/types/platform';
import { getHealth as getLiveHealth } from '@/features/platform/platform-admin/api/live';

export interface HealthOverview {
  services: PlatformService[];
  activeIncidents: Incident[];
  refreshedAt: string;
}

export interface IncidentView {
  incident: Incident;
  service: PlatformService;
  /** Tickets whose investigation is linked to this incident. */
  relatedTickets: { id: string; reference: string; title: string }[];
}

export const getHealth = (): Promise<HealthOverview> =>
  getLiveHealth();

/** The backend has no incident records; live health lists none, so this is not reached. */
export const getIncident = (_id: string): Promise<IncidentView> => Promise.reject(new Error('Incident records are not available from the backend yet.'));
