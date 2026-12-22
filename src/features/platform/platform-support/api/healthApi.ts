import type { Incident, PlatformService } from '@/shared/types/platform';
import { incidentsTable, mockQuery, nowIso, servicesTable, ticketsTable } from '@/mocks';
import { USE_MOCKS } from '@/features/platform/live/request';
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
  !USE_MOCKS
    ? getLiveHealth()
    : mockQuery(() => ({
    services: servicesTable.list(),
    activeIncidents: incidentsTable.list().filter((incident) => incident.state !== 'resolved'),
    refreshedAt: nowIso(),
  }));

export const getIncident = (id: string): Promise<IncidentView> =>
  mockQuery(() => {
    const incident = incidentsTable.get(id);
    const service = servicesTable.get(incident.serviceId);
    return {
      incident,
      service,
      relatedTickets: ticketsTable
        .list()
        .filter((ticket) => ticket.investigation.some((entry) => entry.text.includes(incident.reference)))
        .map(({ id: ticketId, reference, title }) => ({ id: ticketId, reference, title })),
    };
  });
