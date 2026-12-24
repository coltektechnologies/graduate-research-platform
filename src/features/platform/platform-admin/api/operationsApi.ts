import type { AuditEvent, Incident, IncidentState, PlatformService, PlatformSettings, SessionUser } from '@/shared/types/platform';
import * as live from '@/features/platform/platform-admin/api/live';


export interface HealthOverview {
  services: PlatformService[];
  activeIncidents: Incident[];
  refreshedAt: string;
}

export interface IncidentView {
  incident: Incident;
  service: PlatformService;
}

export const getHealth = (): Promise<HealthOverview> =>
  live.getHealth();

/** The backend has no incident records; live health lists none, so these are not reached. */
export const getIncident = (_id: string): Promise<IncidentView> => Promise.reject(new Error('Incident records are not available from the backend yet.'));

export const addIncidentUpdate = (_user: SessionUser, _id: string, _text: string, _state: IncidentState): Promise<Incident> => Promise.reject(new Error('Incident records are not available from the backend yet.'));

export const listPlatformAudit = (): Promise<AuditEvent[]> =>
  live.listAudit();

export const getAuditEvent = (id: string): Promise<AuditEvent> => (live.getAuditEvent(id));

export const getSettings = (): Promise<PlatformSettings> => (live.getSettings());

/** Saves settings when nobody else changed them since they were loaded. */
export const saveSettings = (_user: SessionUser, next: PlatformSettings, changes: string[], expectedVersion: number): Promise<PlatformSettings> =>
  live.saveSettings(next, changes, expectedVersion);
