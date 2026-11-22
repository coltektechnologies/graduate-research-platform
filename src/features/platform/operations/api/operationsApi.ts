import type { AuditEvent, Institution } from '@/shared/types/platform';
import { isTicketOpen } from '@/shared/utils/platform';
import { auditTable, dataChanges, incidentsTable, institutionsTable, MOCK_NOW, mockQuery, nowIso, servicesTable, ticketsTable } from '@/mocks';
import type { InstitutionSummary, OperationsDashboard } from '@/features/platform/operations/types';

const RECENT_EVENTS = 5;
const LIFECYCLES: Institution['lifecycle'][] = ['onboarding', 'pilot', 'active', 'suspended', 'closed'];

export const subscribeToOperations = dataChanges.subscribe;

/** Reference date for relative labels such as "Today". */
export const operationsNow = (): Date => MOCK_NOW;

const toSummary = (institution: Institution): InstitutionSummary => ({
  id: institution.id,
  name: institution.name,
  shortName: institution.shortName,
  tenantKey: institution.tenantKey,
  region: institution.region,
  lifecycle: institution.lifecycle,
  pilot: institution.pilot,
  readiness: institution.readiness,
  health: institution.health,
  healthNote: institution.healthNote,
  users: institution.users,
  researchCases: institution.researchCases,
  createdAt: institution.createdAt,
  history: institution.history,
  adminActive: institution.primaryAdmin.state === 'active',
  openTickets: ticketsTable.list().filter((ticket) => ticket.institutionId === institution.id && isTicketOpen(ticket)).length,
});

/** Audit events with reasons and private context removed. */
const toSummaryEvent = (event: AuditEvent): AuditEvent => ({ ...event, reason: null, context: [] });

const newestFirst = (a: AuditEvent, b: AuditEvent) => b.at.localeCompare(a.at);

export const getOperationsDashboard = (): Promise<OperationsDashboard> =>
  mockQuery(() => {
    const institutions = institutionsTable.list();
    const byLifecycle = Object.fromEntries(LIFECYCLES.map((lifecycle) => [lifecycle, institutions.filter((item) => item.lifecycle === lifecycle).length])) as OperationsDashboard['byLifecycle'];
    return {
      total: institutions.length,
      byLifecycle,
      users: institutions.reduce((sum, item) => sum + item.users, 0),
      researchCases: institutions.reduce((sum, item) => sum + item.researchCases, 0),
      services: servicesTable.list(),
      activeIncidents: incidentsTable.list().filter((incident) => incident.state !== 'resolved'),
      attention: institutions.filter((item) => item.health !== 'healthy' || item.lifecycle === 'suspended').map(toSummary),
      recentEvents: auditTable.list().sort(newestFirst).slice(0, RECENT_EVENTS).map(toSummaryEvent),
      refreshedAt: nowIso(),
    };
  });

export const listInstitutions = (): Promise<InstitutionSummary[]> =>
  mockQuery(() => institutionsTable.list().map(toSummary).sort((a, b) => a.name.localeCompare(b.name)), { empty: () => [] });

export const getInstitution = (id: string): Promise<InstitutionSummary> => mockQuery(() => toSummary(institutionsTable.get(id)));

export const getHealth = () =>
  mockQuery(() => ({
    services: servicesTable.list(),
    activeIncidents: incidentsTable.list().filter((incident) => incident.state !== 'resolved'),
    incidents: incidentsTable
      .list()
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
      .map((incident) => ({ incident, serviceName: servicesTable.find(incident.serviceId)?.name ?? incident.serviceId })),
    refreshedAt: nowIso(),
  }));

export const getIncident = (id: string) =>
  mockQuery(() => {
    const incident = incidentsTable.get(id);
    return { incident, service: servicesTable.get(incident.serviceId) };
  });

export const listAudit = (): Promise<AuditEvent[]> => mockQuery(() => auditTable.list().sort(newestFirst).map(toSummaryEvent), { empty: () => [] });

export const getAuditEvent = (id: string): Promise<AuditEvent> => mockQuery(() => toSummaryEvent(auditTable.get(id)));
