import { roleLabel } from '@/shared/config/roles';
import type { AuditEvent, Incident, IncidentState, PlatformService, PlatformSettings, SessionUser } from '@/shared/types/platform';
import { auditTable, createId, incidentsTable, mockMutation, mockQuery, nowIso, recordAudit, servicesTable, settingsStore } from '@/mocks';
import * as live from '@/features/platform/platform-admin/api/live';

const USE_MOCKS = live.USE_MOCKS;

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
  !USE_MOCKS
    ? live.getHealth()
    : mockQuery(() => ({
    services: servicesTable.list(),
    activeIncidents: incidentsTable.list().filter((incident) => incident.state !== 'resolved'),
    refreshedAt: nowIso(),
  }));

export const getIncident = (id: string): Promise<IncidentView> =>
  mockQuery(() => {
    const incident = incidentsTable.get(id);
    return { incident, service: servicesTable.get(incident.serviceId) };
  });

/** Adds a timeline entry. Resolving the incident restores its service. */
export const addIncidentUpdate = (user: SessionUser, id: string, text: string, state: IncidentState): Promise<Incident> =>
  mockMutation(() => {
    const now = nowIso();
    const updated = incidentsTable.update(id, (incident) => ({
      state,
      timeline: [...incident.timeline, { id: createId('tl'), at: now, text }],
      resolvedAt: state === 'resolved' ? now : null,
    }));
    servicesTable.update(updated.serviceId, (service) => ({
      state: state === 'resolved' ? 'operational' : service.state === 'operational' ? 'degraded' : service.state,
      incidentId: state === 'resolved' ? null : updated.id,
    }));
    recordAudit({
      actorName: user.name,
      actorRole: roleLabel(user.role),
      action: 'Incident status updated',
      summary: text,
      targetLabel: updated.reference,
      institutionId: null,
      institutionName: null,
      category: 'incident',
      scope: 'platform',
    });
    return updated;
  });

/** Events Platform Admin can see: platform scope plus support and session events. */
const visibleToPlatformAdmin = (event: AuditEvent) =>
  event.scope === 'platform' || event.category === 'support' || event.category === 'session' || event.category === 'incident';

export const listPlatformAudit = (): Promise<AuditEvent[]> =>
  !USE_MOCKS
    ? live.listAudit()
    : mockQuery(() => auditTable.list().filter(visibleToPlatformAdmin).sort((a, b) => b.at.localeCompare(a.at)), { empty: () => [] });

export const getAuditEvent = (id: string): Promise<AuditEvent> => (USE_MOCKS ? mockQuery(() => auditTable.get(id)) : live.getAuditEvent(id));

export const getSettings = (): Promise<PlatformSettings> => (USE_MOCKS ? mockQuery(() => settingsStore.get()) : live.getSettings());

/** Saves settings when nobody else changed them since they were loaded. */
export const saveSettings = (user: SessionUser, next: PlatformSettings, changes: string[], expectedVersion: number): Promise<PlatformSettings> =>
  !USE_MOCKS
    ? live.saveSettings(next, changes, expectedVersion)
    : mockMutation(
    () => {
      const saved = { ...next, version: settingsStore.get().version + 1 };
      settingsStore.set(saved);
      recordAudit({
        actorName: user.name,
        actorRole: roleLabel(user.role),
        action: 'Platform defaults changed',
        summary: changes.join('; '),
        targetLabel: 'Platform settings',
        institutionId: null,
        institutionName: null,
        category: 'config',
        scope: 'platform',
        context: changes,
      });
      return saved;
    },
    { expectedVersion, currentVersion: () => settingsStore.get().version },
  );
