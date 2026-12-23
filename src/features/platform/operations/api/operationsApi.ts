import type { AuditEvent, Institution } from '@/shared/types/platform';
import { isTicketOpen } from '@/shared/utils/platform';
import { auditTable, dataChanges, incidentsTable, institutionsTable, MOCK_NOW, mockQuery, nowIso, servicesTable, ticketsTable } from '@/mocks';
import type { InstitutionSummary, OperationsDashboard } from '@/features/platform/operations/types';
import { USE_MOCKS, backendChanges } from '@/features/platform/live/request';
import * as live from '@/features/platform/platform-admin/api/live';
import type { InstitutionView } from '@/features/platform/platform-admin/types';

const RECENT_EVENTS = 5;
const LIFECYCLES: Institution['lifecycle'][] = ['onboarding', 'pilot', 'active', 'suspended', 'closed'];

export const subscribeToOperations = USE_MOCKS ? dataChanges.subscribe : backendChanges.subscribe;

/** Reference date for relative labels such as "Today". */
export const operationsNow = (): Date => (USE_MOCKS ? MOCK_NOW : new Date());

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

// ---------------------------------------------------------------- backend views

/** Operations Viewers read the same institution list as Platform Admin, without contacts or usage. */
const liveSummary = (institution: InstitutionView): InstitutionSummary => ({
  id: institution.id,
  name: institution.name,
  shortName: institution.shortName,
  tenantKey: institution.tenantKey,
  region: institution.region,
  lifecycle: institution.lifecycle,
  pilot: institution.pilot,
  readiness: institution.readiness,
  health: institution.lifecycle === 'suspended' ? 'attention' : 'healthy',
  healthNote: '',
  users: 0,
  researchCases: 0,
  createdAt: institution.createdAt,
  history: institution.history,
  adminActive: institution.primaryAdmin.state === 'active',
  openTickets: 0,
  partial: true,
});

/** Platform audit for Operations Viewers is a summary list; single events are read from it. */
const liveAudit = () => live.listAudit().then((events) => events.map(toSummaryEvent));

const liveDashboard = async (): Promise<OperationsDashboard> => {
  const [institutions, health, events] = await Promise.all([
    live.listInstitutions(),
    live.getHealth().catch(() => null),
    liveAudit().catch(() => [] as AuditEvent[]),
  ]);
  const byLifecycle = Object.fromEntries(LIFECYCLES.map((lifecycle) => [lifecycle, institutions.filter((item) => item.lifecycle === lifecycle).length])) as OperationsDashboard['byLifecycle'];
  return {
    total: institutions.length,
    byLifecycle,
    users: 0,
    researchCases: 0,
    services: health?.services ?? [],
    activeIncidents: [],
    attention: institutions.filter((item) => item.lifecycle === 'suspended' || item.attention !== 'normal').map(liveSummary),
    recentEvents: events.slice(0, RECENT_EVENTS),
    refreshedAt: new Date().toISOString(),
  };
};

const liveHealth = async () => {
  const health = await live.getHealth();
  return { ...health, incidents: [] };
};

export const getOperationsDashboard = (): Promise<OperationsDashboard> =>
  !USE_MOCKS
    ? liveDashboard()
    : mockQuery(() => {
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
  !USE_MOCKS
    ? live.listInstitutions().then((items) => items.map(liveSummary).sort((a, b) => a.name.localeCompare(b.name)))
    : mockQuery(() => institutionsTable.list().map(toSummary).sort((a, b) => a.name.localeCompare(b.name)), { empty: () => [] });

export const getInstitution = (id: string): Promise<InstitutionSummary> =>
  USE_MOCKS ? mockQuery(() => toSummary(institutionsTable.get(id))) : live.getInstitution(id).then(liveSummary);

export const getHealth = () =>
  !USE_MOCKS
    ? liveHealth()
    : mockQuery(() => ({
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

export const listAudit = (): Promise<AuditEvent[]> =>
  USE_MOCKS ? mockQuery(() => auditTable.list().sort(newestFirst).map(toSummaryEvent), { empty: () => [] }) : liveAudit();

/** Operations Viewers cannot open a single event on the backend, so it is taken from the summary list. */
export const getAuditEvent = (id: string): Promise<AuditEvent> =>
  USE_MOCKS
    ? mockQuery(() => toSummaryEvent(auditTable.get(id)))
    : liveAudit().then((events) => {
        const event = events.find((item) => item.id === id);
        if (!event) throw new Error('This audit event is no longer available.');
        return event;
      });
