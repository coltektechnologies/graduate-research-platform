import type { AuditEvent, Institution } from '@/shared/types/platform';
import type { Incident, PlatformService } from '@/shared/types/platform';
import type { InstitutionSummary, OperationsDashboard } from '@/features/platform/operations/types';
import { backendChanges } from '@/features/platform/live/request';
import * as live from '@/features/platform/platform-admin/api/live';
import type { InstitutionView } from '@/features/platform/platform-admin/types';

const RECENT_EVENTS = 5;
const LIFECYCLES: Institution['lifecycle'][] = ['onboarding', 'pilot', 'active', 'suspended', 'closed'];

export const subscribeToOperations = backendChanges.subscribe;

/** Reference date for relative labels such as "Today". */
export const operationsNow = (): Date => (new Date());

/** Audit events with reasons and private context removed. */
const toSummaryEvent = (event: AuditEvent): AuditEvent => ({ ...event, reason: null, context: [] });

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
  liveDashboard();

export const listInstitutions = (): Promise<InstitutionSummary[]> =>
  live.listInstitutions().then((items) => items.map(liveSummary).sort((a, b) => a.name.localeCompare(b.name)));

export const getInstitution = (id: string): Promise<InstitutionSummary> =>
  live.getInstitution(id).then(liveSummary);

export const getHealth = () =>
  liveHealth();

/** The backend has no incident records; live health lists none, so this is not reached. */
export const getIncident = (_id: string): Promise<{ incident: Incident; service: PlatformService }> => Promise.reject(new Error('Incident records are not available from the backend yet.'));

export const listAudit = (): Promise<AuditEvent[]> =>
  liveAudit();

/** Operations Viewers cannot open a single event on the backend, so it is taken from the summary list. */
export const getAuditEvent = (id: string): Promise<AuditEvent> =>
  liveAudit().then((events) => {
        const event = events.find((item) => item.id === id);
        if (!event) throw new Error('This audit event is no longer available.');
        return event;
      });
