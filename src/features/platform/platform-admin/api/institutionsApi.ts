import { roleLabel } from '@/shared/config/roles';
import type { Institution, LifecycleEvent, SessionUser } from '@/shared/types/platform';
import { formatDate, formatShortDate } from '@/shared/utils/format';
import { daysBetween, isOpenPilot, isTicketOpen, isUrgentTicket, pilotDaysRemaining, pilotTiming } from '@/shared/utils/platform';
import {
  createId,
  daysFromNow,
  institutionsTable,
  MOCK_NOW,
  mockMutation,
  mockQuery,
  nowIso,
  recordAudit,
  servicesTable,
  staffTable,
  ticketsTable,
} from '@/mocks';
import type {
  AttentionItem,
  AttentionLevel,
  ClosureInput,
  CreateInstitutionInput,
  DashboardSummary,
  InstitutionView,
  PilotPortfolio,
  ReplaceAdminInput,
} from '@/features/platform/platform-admin/types';
import * as live from '@/features/platform/platform-admin/api/live';

const USE_MOCKS = live.USE_MOCKS;

export class PlatformAdminError extends Error {
  readonly code: 'tenant_key_taken' | 'invalid_state';

  constructor(code: PlatformAdminError['code']) {
    super(code);
    this.name = 'PlatformAdminError';
    this.code = code;
  }
}

const attentionFor = (institution: Institution): AttentionLevel => {
  if (institution.lifecycle === 'suspended') return 'suspended';
  if (!isOpenPilot(institution) || !institution.pilot) return 'normal';
  const timing = pilotTiming(institution.pilot, MOCK_NOW);
  if (timing === 'expired') return 'decision_required';
  if (timing === 'ending_soon') return 'review_soon';
  return 'normal';
};

/** Adds values derived from today's date. */
export const toView = (institution: Institution): InstitutionView => {
  const openPilot = isOpenPilot(institution) || institution.lifecycle === 'onboarding';
  return {
    ...institution,
    pilotTiming: openPilot && institution.pilot ? pilotTiming(institution.pilot, MOCK_NOW) : null,
    pilotDaysRemaining: openPilot && institution.pilot ? pilotDaysRemaining(institution.pilot, MOCK_NOW) : null,
    pilotStartsIn: openPilot && institution.pilot ? Math.max(0, daysBetween(MOCK_NOW, institution.pilot.start)) : null,
    attention: attentionFor(institution),
  };
};

const listViews = () => institutionsTable.list().map(toView);

const QUARTER_START = new Date(Date.UTC(MOCK_NOW.getUTCFullYear(), Math.floor(MOCK_NOW.getUTCMonth() / 3) * 3, 1));

export const getDashboard = (): Promise<DashboardSummary> =>
  !USE_MOCKS
    ? live.getDashboard()
    : mockQuery(
    () => {
      const institutions = listViews();
      const pilots = institutions.filter((item) => item.lifecycle === 'pilot');
      const endingSoon = institutions.filter((item) => item.pilotTiming === 'ending_soon' && item.lifecycle === 'pilot');
      const expired = institutions.filter((item) => item.pilotTiming === 'expired' && item.lifecycle === 'pilot');
      const suspended = institutions.filter((item) => item.lifecycle === 'suspended');
      const security = staffTable.list().filter((staff) => staff.mfa === 'reset_pending');
      const degraded = servicesTable.list().filter((service) => service.state !== 'operational');
      const tickets = ticketsTable.list().filter((ticket) => ticket.owner === 'platform' && isTicketOpen(ticket));

      const attention: AttentionItem[] = [
        ...expired.map<AttentionItem>((item) => ({ id: `exp-${item.id}`, title: item.shortName, status: 'decision', tone: 'warning', area: 'pilot', target: { kind: 'pilot', institutionId: item.id } })),
        ...endingSoon.map<AttentionItem>((item) => ({ id: `end-${item.id}`, title: item.shortName, status: `ends:${item.pilotDaysRemaining ?? 0}`, tone: 'neutral', area: 'pilot', target: { kind: 'pilot', institutionId: item.id } })),
        ...suspended.map<AttentionItem>((item) => ({ id: `sus-${item.id}`, title: item.shortName, status: 'suspended', tone: 'danger', area: 'suspension', target: { kind: 'suspension', institutionId: item.id } })),
        ...security.map<AttentionItem>((staff) => ({ id: `sec-${staff.id}`, title: staff.name, status: 'mfa', tone: 'neutral', area: 'security', target: { kind: 'staff', staffId: staff.id } })),
        ...degraded.map<AttentionItem>((service) => ({
          id: `svc-${service.id}`,
          title: service.name,
          status: 'degraded',
          tone: 'warning',
          area: 'health',
          target: service.incidentId ? { kind: 'incident', incidentId: service.incidentId } : { kind: 'access' },
        })),
      ];

      return {
        institutions: { total: institutions.length, active: institutions.filter((item) => item.lifecycle === 'active').length },
        pilots: { active: pilots.length, endingSoon: endingSoon.length },
        support: { open: tickets.length, urgent: tickets.filter(isUrgentTicket).length },
        health: { degraded: degraded.length },
        attention,
        attentionCounts: {
          endingSoon: endingSoon.length,
          decisions: expired.length,
          suspended: suspended.length,
          security: security.length,
          health: degraded.length,
        },
      };
    },
    {
      empty: () => ({
        institutions: { total: 0, active: 0 },
        pilots: { active: 0, endingSoon: 0 },
        support: { open: 0, urgent: 0 },
        health: { degraded: 0 },
        attention: [],
        attentionCounts: { endingSoon: 0, decisions: 0, suspended: 0, security: 0, health: 0 },
      }),
    },
  );

export const listInstitutions = (): Promise<InstitutionView[]> => (USE_MOCKS ? mockQuery(listViews, { empty: () => [] }) : live.listInstitutions());

export const getInstitution = (id: string): Promise<InstitutionView> => (USE_MOCKS ? mockQuery(() => toView(institutionsTable.get(id))) : live.getInstitution(id));

export const getPilotPortfolio = (): Promise<PilotPortfolio> =>
  !USE_MOCKS
    ? live.getPilotPortfolio()
    : mockQuery(
    () => {
      const institutions = listViews();
      const pilots = institutions
        .filter((item) => item.pilotTiming !== null)
        .sort((a, b) => (a.pilotDaysRemaining ?? 0) - (b.pilotDaysRemaining ?? 0));
      return {
        activePilots: institutions.filter((item) => item.lifecycle === 'pilot').length,
        endingSoon: pilots.filter((item) => item.pilotTiming === 'ending_soon').length,
        expired: pilots.filter((item) => item.pilotTiming === 'expired').length,
        convertedThisQuarter: institutions.filter(
          (item) => item.pilot?.decision === 'converted' && item.pilot.decidedAt && new Date(item.pilot.decidedAt) >= QUARTER_START,
        ).length,
        pilots,
      };
    },
    { empty: () => ({ activePilots: 0, endingSoon: 0, expired: 0, convertedThisQuarter: 0, pilots: [] }) },
  );

const actorOf = (user: SessionUser) => ({ actorName: user.name, actorRole: roleLabel(user.role) });

const lifecycleEvent = (user: SessionUser, title: string, note: string): LifecycleEvent => ({
  id: createId('ev'),
  at: nowIso(),
  title,
  actor: user.name,
  actorRole: roleLabel(user.role),
  note,
});

/** Applies a change, appends a lifecycle event and bumps the record version. */
const applyLifecycle = (id: string, user: SessionUser, title: string, note: string, patch: (current: Institution) => Partial<Institution>) =>
  institutionsTable.update(id, (current) => ({
    ...patch(current),
    history: [lifecycleEvent(user, title, note), ...current.history],
    version: current.version + 1,
  }));

const versionOf = (id: string) => () => institutionsTable.get(id).version;

const auditLifecycle = (user: SessionUser, institution: Institution, action: string, summary: string, reason: string | null = null, context: string[] = []) =>
  recordAudit({
    ...actorOf(user),
    action,
    summary,
    targetLabel: institution.shortName,
    institutionId: institution.id,
    institutionName: institution.name,
    category: 'lifecycle',
    scope: 'platform',
    reason,
    context,
  });

/** The backend checks keys on create, so this only checks the mock store. */
export const isTenantKeyTaken = (key: string): boolean => USE_MOCKS && institutionsTable.list().some((item) => item.tenantKey === key.trim().toLowerCase());

export const createInstitution = (user: SessionUser, input: CreateInstitutionInput): Promise<Institution> =>
  !USE_MOCKS
    ? live.createInstitution({
        key: input.tenantKey.trim().toUpperCase(),
        slug: input.tenantKey.trim().toLowerCase(),
        displayName: input.name.trim(),
        officialDomain: input.officialDomain.trim().toLowerCase(),
        officialContactEmail: input.officialContactEmail.trim().toLowerCase(),
        brandingName: input.shortName.trim() || undefined,
        plannedPilot: input.lifecycle === 'pilot' ? { startsAt: new Date(input.pilotStart).toISOString(), endsAt: new Date(input.pilotEnd).toISOString() } : undefined,
        initialAdmin: {
          fullName: input.adminName.trim(),
          email: input.adminEmail.trim().toLowerCase(),
          office: input.adminTitle.trim() || undefined,
          approvalReference: input.approvalReference.trim(),
        },
      })
    : mockMutation(() => {
    if (isTenantKeyTaken(input.tenantKey)) throw new PlatformAdminError('tenant_key_taken');
    const now = nowIso();
    const isPilot = input.lifecycle === 'pilot';
    const id = createId('inst');
    const window = isPilot ? `${formatShortDate(input.pilotStart)} to ${formatShortDate(input.pilotEnd)}` : '';
    const institution: Institution = {
      id,
      name: input.name.trim(),
      shortName: input.shortName.trim(),
      tenantKey: input.tenantKey.trim().toLowerCase(),
      country: input.country,
      region: input.country,
      timezone: input.timezone,
      lifecycle: 'onboarding',
      pilot: isPilot
        ? { start: new Date(input.pilotStart).toISOString(), end: new Date(input.pilotEnd).toISOString(), originalEnd: new Date(input.pilotEnd).toISOString(), decision: 'none', decidedAt: null, extensions: [] }
        : null,
      primaryAdmin: {
        name: input.adminName.trim(),
        email: input.adminEmail.trim().toLowerCase(),
        title: input.adminTitle.trim(),
        state: 'invited',
        invitedAt: now,
        expiresAt: daysFromNow(3),
        activatedAt: null,
      },
      readiness: { academicStructure: 'pending', workflowPolicy: 'pending', branding: 'pending' },
      health: 'healthy',
      healthNote: 'Onboarding',
      users: 1,
      researchCases: 0,
      createdAt: now,
      suspension: null,
      closure: null,
      history: [lifecycleEvent(user, 'Tenant created', isPilot ? `Lifecycle: Onboarding · pilot ${window}` : 'Lifecycle: Onboarding')],
      version: 1,
    };
    const created = institutionsTable.insert(institution);
    auditLifecycle(user, created, 'Tenant created', isPilot ? `Lifecycle: Onboarding · pilot ${window}` : 'Lifecycle: Onboarding');
    return created;
  });

export const resendAdminInvite = (user: SessionUser, id: string): Promise<Institution> =>
  !USE_MOCKS
    ? live.resendInitialAdmin(id)
    : mockMutation(() => {
    const updated = applyLifecycle(id, user, 'Initial admin invitation resent', 'Fresh link issued', (current) => ({
      primaryAdmin: { ...current.primaryAdmin, state: 'invited', invitedAt: nowIso(), expiresAt: daysFromNow(3) },
    }));
    auditLifecycle(user, updated, 'Initial admin invitation resent', `Invitation to ${updated.primaryAdmin.name}`);
    return updated;
  });

export const replaceAdmin = (user: SessionUser, id: string, input: ReplaceAdminInput, expectedVersion: number): Promise<Institution> =>
  !USE_MOCKS
    ? live.replaceInitialAdmin(
        id,
        expectedVersion,
        { fullName: input.name.trim(), email: input.email.trim().toLowerCase(), office: input.title.trim() || undefined, approvalReference: input.approvalReference?.trim() ?? '' },
        input.reasonCode ?? 'nominee_changed',
      )
    : mockMutation(
    () => {
      const previous = institutionsTable.get(id).primaryAdmin.name;
      const updated = applyLifecycle(id, user, 'Institution admin replaced', `${previous} → ${input.name}. ${input.reason}`, (current) => ({
        primaryAdmin: {
          name: input.name.trim(),
          email: input.email.trim().toLowerCase(),
          title: input.title.trim() || current.primaryAdmin.title,
          state: 'invited',
          invitedAt: nowIso(),
          expiresAt: daysFromNow(3),
          activatedAt: null,
        },
      }));
      auditLifecycle(user, updated, 'Institution admin replaced', `${previous} → ${input.name}`, input.reason);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

export const convertPilot = (user: SessionUser, id: string, input: { effectiveDate: string; note: string }, expectedVersion: number): Promise<Institution> =>
  !USE_MOCKS
    ? live.runInstitutionAction(id, 'convert-pilot', expectedVersion, input.note)
    : mockMutation(
    () => {
      const current = institutionsTable.get(id);
      if (current.lifecycle !== 'pilot' || !current.pilot) throw new PlatformAdminError('invalid_state');
      const updated = applyLifecycle(id, user, 'Pilot converted to Active', `Effective ${formatDate(input.effectiveDate)}. ${input.note}`, (record) => ({
        lifecycle: 'active',
        pilot: record.pilot ? { ...record.pilot, decision: 'converted', decidedAt: nowIso() } : null,
        health: 'healthy',
        healthNote: 'Healthy',
      }));
      auditLifecycle(user, updated, 'Pilot converted to Active', 'Lifecycle: Pilot → Active', input.note, [
        'Conversion changed tenant lifecycle status only.',
        'No user recreation, workflow reset, migration or feature unlock occurred.',
        'Original pilot window remains in lifecycle history.',
      ]);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

export const extendPilot = (user: SessionUser, id: string, input: { newEnd: string; reason: string }, expectedVersion: number): Promise<Institution> =>
  !USE_MOCKS
    ? live.extendPilot(id, input.newEnd, input.reason, expectedVersion)
    : mockMutation(
    () => {
      const current = institutionsTable.get(id);
      if (!current.pilot) throw new PlatformAdminError('invalid_state');
      const newEnd = new Date(input.newEnd).toISOString();
      const updated = applyLifecycle(id, user, 'Pilot extended', `New end ${formatDate(newEnd)}. ${input.reason}`, (record) => ({
        pilot: record.pilot
          ? {
              ...record.pilot,
              end: newEnd,
              extensions: [
                ...record.pilot.extensions,
                { id: createId('ext'), previousEnd: record.pilot.end, newEnd, reason: input.reason, recordedAt: nowIso(), recordedBy: user.name },
              ],
            }
          : null,
      }));
      auditLifecycle(user, updated, 'Pilot extended', `New end ${formatDate(newEnd)}`, input.reason);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

export const suspendInstitution = (user: SessionUser, id: string, reason: string, expectedVersion: number): Promise<Institution> =>
  !USE_MOCKS
    ? live.runInstitutionAction(id, 'suspend', expectedVersion, reason)
    : mockMutation(
    () => {
      const updated = applyLifecycle(id, user, 'Institution suspended', reason, () => ({
        lifecycle: 'suspended',
        suspension: { at: nowIso(), reason, by: user.name },
        health: 'attention',
        healthNote: 'Access paused',
      }));
      auditLifecycle(user, updated, 'Institution suspended', reason, reason);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

export const reactivateInstitution = (user: SessionUser, id: string, note: string, expectedVersion: number): Promise<Institution> =>
  !USE_MOCKS
    ? live.runInstitutionAction(id, 'reactivate', expectedVersion, note)
    : mockMutation(
    () => {
      const updated = applyLifecycle(id, user, 'Institution reactivated', note, (current) => ({
        lifecycle: current.pilot?.decision === 'none' ? 'pilot' : 'active',
        suspension: null,
        health: 'healthy',
        healthNote: 'Healthy',
      }));
      auditLifecycle(user, updated, 'Institution reactivated', note, note);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

export const closeInstitution = (user: SessionUser, id: string, input: ClosureInput, expectedVersion: number): Promise<Institution> =>
  !USE_MOCKS
    ? live.runInstitutionAction(id, 'close', expectedVersion, input.reason)
    : mockMutation(
    () => {
      const updated = applyLifecycle(id, user, 'Institution closed', `${input.reason}. ${input.retention}.`, (current) => ({
        lifecycle: 'closed',
        pilot: current.pilot?.decision === 'none' ? { ...current.pilot, decision: 'ended', decidedAt: nowIso() } : current.pilot,
        suspension: null,
        closure: { effectiveDate: new Date(input.effectiveDate).toISOString(), reason: input.reason, retention: input.retention, exportOption: input.exportOption, recordedAt: nowIso() },
        healthNote: 'Closed',
      }));
      auditLifecycle(user, updated, 'Institution closed', `${input.reason} · ${input.retention}`, input.reason, [`Export: ${input.exportOption}`]);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

/** Admits an onboarding institution, as a pilot when a window is given, otherwise straight to Active. */
export const admitInstitution = (
  user: SessionUser,
  id: string,
  input: { reason: string; pilot: { start: string; end: string } | null },
  expectedVersion: number,
): Promise<Institution> =>
  !USE_MOCKS
    ? live.admitInstitution(
        id,
        expectedVersion,
        input.reason,
        input.pilot ? { startsAt: new Date(input.pilot.start).toISOString(), endsAt: new Date(input.pilot.end).toISOString() } : undefined,
      )
    : mockMutation(
        () => {
          const pilot = input.pilot;
          const title = pilot ? 'Admitted to pilot' : 'Admitted to Active';
          const updated = applyLifecycle(id, user, title, input.reason, (current) => ({
            lifecycle: pilot ? 'pilot' : 'active',
            pilot: pilot
              ? {
                  start: new Date(pilot.start).toISOString(),
                  end: new Date(pilot.end).toISOString(),
                  originalEnd: new Date(pilot.end).toISOString(),
                  decision: 'none',
                  decidedAt: null,
                  extensions: [],
                }
              : current.pilot,
          }));
          auditLifecycle(user, updated, title, `Lifecycle: Onboarding → ${pilot ? 'Pilot' : 'Active'}`, input.reason);
          return updated;
        },
        { expectedVersion, currentVersion: versionOf(id) },
      );
