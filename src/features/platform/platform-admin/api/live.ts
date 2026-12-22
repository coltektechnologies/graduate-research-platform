import { createEmitter, MockConflictError, settingsStore } from '@/mocks';
import { ApiError, ENDPOINTS, gale, type GaleRequestOptions } from '@/shared/api';
import { APP_CONFIG } from '@/shared/config/app';
import type {
  AdminInvitationState,
  AuditEvent,
  Incident,
  Institution,
  InstitutionLifecycle,
  LifecycleEvent,
  MfaState,
  PilotTiming,
  PlatformRole,
  PlatformService,
  PlatformSettings,
  PlatformStaff,
  StaffState,
} from '@/shared/types/platform';
import { daysBetween, pilotDaysRemaining } from '@/shared/utils/platform';
import { PLATFORM_ROLE_LABELS as ROLE_LABELS } from '@/features/platform/platform-admin/content/staff';
import type { AttentionItem, AttentionLevel, DashboardSummary, InstitutionView, PilotPortfolio } from '@/features/platform/platform-admin/types';

/*
 * Platform Admin on the Gale backend (VITE_ENABLE_MOCKS=false).
 * Backend records are converted here to the shapes the screens already use,
 * so the screens do not change. Fields the backend does not provide are left
 * empty and the view is marked `partial`, so screens can hide them.
 */

export const USE_MOCKS = APP_CONFIG.useMocks;

const API = ENDPOINTS.platform.admin;

/** Backend writes notify this so open screens reload, as the mock store does. */
const backendChanges = createEmitter();
export const subscribeToBackend = backendChanges.subscribe;

/** Shown when the backend asks for a recent authenticator sign-in before a sensitive change. */
export const RECENT_VERIFICATION_MESSAGE = 'For security, sign out and sign in again, then repeat this action.';

/**
 * Calls the backend. A changed record becomes the same conflict error the mock
 * store raises, so the existing "reload and retry" handling keeps working.
 */
async function call<T>(path: string, options: GaleRequestOptions = {}, expectedVersion?: number): Promise<T> {
  try {
    return await gale<T>(path, options);
  } catch (error) {
    if (error instanceof ApiError && error.code === 'CONCURRENT_MODIFICATION' && expectedVersion !== undefined) {
      throw new MockConflictError(expectedVersion, expectedVersion + 1);
    }
    if (error instanceof ApiError && error.code === 'RECENT_VERIFICATION_REQUIRED') {
      throw new ApiError({ status: error.status, code: error.code, message: RECENT_VERIFICATION_MESSAGE, requestId: error.requestId });
    }
    throw error;
  }
}

/** Sends a write with CSRF and a retry key, then tells open screens to reload. */
async function write<T>(path: string, body: unknown, expectedVersion?: number): Promise<T> {
  const result = await call<T>(path, { method: 'POST', body, idempotent: true }, expectedVersion);
  backendChanges.notify();
  return result;
}

interface Page<T> {
  items: T[];
  page?: { nextCursor: string | null; hasNextPage: boolean };
}

/** Reads every page of a cursor list, up to a safe limit. */
async function readAll<T>(path: string, query: GaleRequestOptions['query'] = {}): Promise<T[]> {
  const items: T[] = [];
  let cursor: string | undefined;
  for (let pageIndex = 0; pageIndex < 20; pageIndex += 1) {
    const page = await call<Page<T>>(path, { query: { ...query, limit: 100, cursor } });
    items.push(...page.items);
    if (!page.page?.hasNextPage || !page.page.nextCursor) break;
    cursor = page.page.nextCursor;
  }
  return items;
}

// ---------------------------------------------------------------- institutions

type PilotPhase = 'upcoming' | 'running' | 'ending_soon' | 'expired' | 'ended';

export interface BackendInstitution {
  id: string;
  key: string;
  slug: string;
  displayName: string;
  status: InstitutionLifecycle;
  revision: number;
  pilotStartsAt: string | null;
  pilotEndsAt: string | null;
  evaluationEndedAt: string | null;
  pilotPhase: PilotPhase | null;
}

interface InitialAdmin {
  revision: number;
  administratorState: 'pending' | 'active';
  invitation: { expiresAt: string; state: string } | null;
}

interface Onboarding {
  checks: { institutionIdentity: boolean; eligibleAdministrator: boolean; minimumAcademicStructure: boolean };
}

interface LifecycleItem {
  id: string;
  actorId: string;
  action: string;
  reason: string;
  createdAt: string;
}

const PHASE_TIMING: Record<PilotPhase, PilotTiming | null> = {
  upcoming: 'upcoming',
  running: 'active',
  ending_soon: 'ending_soon',
  expired: 'expired',
  ended: null,
};

/** "convert_pilot" → "Convert pilot". */
const humanise = (value: string) => {
  const text = value.replace(/[._-]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** The first-administrator record keeps its own revision, separate from the institution's. */
const adminRevisions = new Map<string, number>();

const adminState = (admin: InitialAdmin | null): AdminInvitationState => {
  if (admin?.administratorState === 'active') return 'active';
  return admin?.invitation?.state === 'expired' ? 'expired' : 'invited';
};

/** Latest lifecycle entry for an action, newest first. */
const latest = (history: LifecycleItem[], action: string) =>
  [...history].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).find((item) => item.action.replace(/[-_]/g, '').startsWith(action));

const toInstitution = (
  record: BackendInstitution,
  extra: { admin?: InitialAdmin | null; onboarding?: Onboarding | null; history?: LifecycleItem[] } = {},
): Institution => {
  const history = extra.history ?? [];
  const suspended = record.status === 'suspended' ? latest(history, 'suspend') : undefined;
  const closed = record.status === 'closed' ? latest(history, 'close') : undefined;
  const first = [...history].sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
  return {
  id: record.id,
  name: record.displayName,
  shortName: record.key,
  tenantKey: record.slug,
  country: '',
  region: '',
  timezone: '',
  lifecycle: record.status,
  pilot:
    record.pilotStartsAt && record.pilotEndsAt
      ? {
          start: record.pilotStartsAt,
          end: record.pilotEndsAt,
          originalEnd: record.pilotEndsAt,
          decision: record.evaluationEndedAt ? (record.status === 'active' ? 'converted' : 'ended') : 'none',
          decidedAt: record.evaluationEndedAt,
          extensions: [],
        }
      : null,
  primaryAdmin: {
    name: '',
    email: '',
    title: '',
    state: adminState(extra.admin ?? null),
    invitedAt: '',
    expiresAt: extra.admin?.invitation?.expiresAt ?? null,
    activatedAt: null,
  },
  readiness: {
    academicStructure: extra.onboarding?.checks.minimumAcademicStructure ? 'configured' : 'pending',
    workflowPolicy: 'pending',
    branding: 'pending',
  },
  health: 'healthy',
  healthNote: '',
  users: 0,
  researchCases: 0,
  createdAt: first?.createdAt ?? '',
  suspension: suspended ? { at: suspended.createdAt, reason: suspended.reason, by: '' } : null,
  closure: closed ? { effectiveDate: closed.createdAt, reason: closed.reason, retention: '', exportOption: '', recordedAt: closed.createdAt } : null,
  history: history.map<LifecycleEvent>((item) => ({
    id: item.id,
    at: item.createdAt,
    title: humanise(item.action),
    actor: '',
    actorRole: '',
    note: item.reason,
  })),
  version: record.revision,
  };
};

const attentionFor = (record: BackendInstitution): AttentionLevel => {
  if (record.status === 'suspended') return 'suspended';
  if (record.pilotPhase === 'expired') return 'decision_required';
  if (record.pilotPhase === 'ending_soon') return 'review_soon';
  return 'normal';
};

/** Institution plus the values the screens derive from today's date. Marked partial. */
export const toInstitutionView = (record: BackendInstitution, extra: Parameters<typeof toInstitution>[1] = {}): InstitutionView => {
  const institution = toInstitution(record, extra);
  const now = new Date();
  const timing = record.pilotPhase ? PHASE_TIMING[record.pilotPhase] : null;
  return {
    ...institution,
    pilotTiming: timing,
    pilotDaysRemaining: timing && institution.pilot ? pilotDaysRemaining(institution.pilot, now) : null,
    pilotStartsIn: timing && institution.pilot ? Math.max(0, daysBetween(now, institution.pilot.start)) : null,
    attention: attentionFor(record),
    partial: true,
  };
};

const optional = <T>(request: Promise<T>): Promise<T | null> => request.catch(() => null);

export const listInstitutions = async (): Promise<InstitutionView[]> =>
  (await readAll<BackendInstitution>(API.institutions)).map((record) => toInstitutionView(record));

/** Summary, first administrator, onboarding checks and lifecycle history in one view. */
export const getInstitution = async (id: string): Promise<InstitutionView> => {
  const [record, admin, onboarding, history] = await Promise.all([
    call<BackendInstitution>(API.institution(id)),
    optional(call<InitialAdmin>(API.initialAdmin(id))),
    optional(call<Onboarding>(API.onboarding(id))),
    optional(readAll<LifecycleItem>(API.lifecycle(id))),
  ]);
  if (admin) adminRevisions.set(id, admin.revision);
  return toInstitutionView(record, { admin, onboarding, history: history ?? [] });
};

export interface CreateInstitutionRequest {
  key: string;
  slug: string;
  displayName: string;
  officialDomain: string;
  officialContactEmail: string;
  brandingName?: string;
  plannedPilot?: { startsAt: string; endsAt: string };
  initialAdmin: { fullName: string; email: string; office?: string; approvalReference: string };
}

export const createInstitution = async (input: CreateInstitutionRequest): Promise<InstitutionView> => {
  const created = await write<{ institutionId: string }>(API.institutions, input);
  return getInstitution(created.institutionId);
};

export type InstitutionAction =
  | 'admit-active'
  | 'admit-pilot'
  | 'convert-pilot'
  | 'extend-pilot'
  | 'end-pilot'
  | 'suspend'
  | 'reactivate'
  | 'close';

/** Runs a lifecycle command, then returns the refreshed institution. */
export const runInstitutionAction = async (
  id: string,
  action: InstitutionAction,
  expectedVersion: number,
  reason: string,
  extra: { window?: { startsAt: string; endsAt: string } } = {},
): Promise<InstitutionView> => {
  await write(API.institutionAction(id, action), { expectedRevision: expectedVersion, reason: oneLine(reason), confirm: true, ...extra }, expectedVersion);
  return getInstitution(id);
};

/** Reasons the backend accepts when replacing the first administrator. */
export type ReplaceReason = 'nominee_changed' | 'nominee_declined' | 'incorrect_details' | 'nominee_unavailable';

const adminRevision = async (id: string): Promise<number> =>
  adminRevisions.get(id) ?? (await call<InitialAdmin>(API.initialAdmin(id))).revision;

export const replaceInitialAdmin = async (
  id: string,
  expectedVersion: number,
  admin: { fullName: string; email: string; office?: string; approvalReference: string },
  reason: ReplaceReason,
): Promise<InstitutionView> => {
  const revision = await adminRevision(id);
  await write(API.initialAdmin(id), { expectedRevision: revision, initialAdmin: admin, reason }, expectedVersion);
  return getInstitution(id);
};

export const resendInitialAdmin = async (id: string): Promise<InstitutionView> => {
  const revision = await adminRevision(id);
  await write(API.resendInitialAdmin(id), { expectedRevision: revision }, revision);
  return getInstitution(id);
};

// ---------------------------------------------------------------- staff

type BackendRole = 'platform_admin' | 'platform_support' | 'operations_viewer';

interface BackendStaff {
  id: string;
  email: string;
  status: 'pending_activation' | 'active' | 'suspended';
  revision: number;
  fullName: string | null;
  invitedBy: string | null;
  roles: BackendRole[];
  mfaState: string | null;
  lastActiveAt: string | null;
  activity?: { event: string; createdAt: string }[];
}

const ROLE_FROM_BACKEND: Record<BackendRole, PlatformRole> = {
  platform_admin: 'PLATFORM_ADMIN',
  platform_support: 'PLATFORM_SUPPORT',
  operations_viewer: 'OPERATIONS_VIEWER',
};

export const ROLE_TO_BACKEND: Record<PlatformRole, BackendRole> = {
  PLATFORM_ADMIN: 'platform_admin',
  PLATFORM_SUPPORT: 'platform_support',
  OPERATIONS_VIEWER: 'operations_viewer',
};

const STATE_FROM_BACKEND: Record<BackendStaff['status'], StaffState> = {
  pending_activation: 'invited',
  active: 'active',
  suspended: 'suspended',
};

const mfaFrom = (value: string | null): MfaState => {
  if (!value || value.includes('not') || value.includes('pending_enrol')) return 'not_enrolled';
  if (value.includes('reset')) return 'reset_pending';
  return 'enabled';
};

const toStaff = (record: BackendStaff): PlatformStaff => ({
  id: record.id,
  name: record.fullName ?? record.email,
  email: record.email,
  role: ROLE_FROM_BACKEND[record.roles[0] ?? 'operations_viewer'],
  state: STATE_FROM_BACKEND[record.status],
  mfa: mfaFrom(record.mfaState),
  createdAt: record.activity?.at(-1)?.createdAt ?? '',
  createdBy: '',
  lastActiveAt: record.lastActiveAt,
  suspension: null,
  activity: (record.activity ?? []).map((item, index) => ({ id: `${record.id}-${index}`, at: item.createdAt, text: humanise(item.event) })),
  version: record.revision,
});

export const listStaff = async (): Promise<PlatformStaff[]> =>
  (await readAll<BackendStaff>(API.staff)).map(toStaff).sort((a, b) => a.name.localeCompare(b.name));

export const getStaff = async (id: string): Promise<PlatformStaff> => toStaff(await call<BackendStaff>(API.staffMember(id)));

export const inviteStaff = async (input: {
  name: string;
  email: string;
  role: PlatformRole;
  approvalReference: string;
  reason: string;
}): Promise<PlatformStaff> => {
  const created = await write<{ id: string }>(API.staffInvitations, {
    fullName: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    role: ROLE_TO_BACKEND[input.role],
    approvalReference: input.approvalReference.trim(),
    reason: oneLine(input.reason),
  });
  return getStaff(created.id);
};

export type StaffAction = 'change-role' | 'suspend' | 'reactivate' | 'reset-mfa';

export const runStaffAction = async (
  id: string,
  action: StaffAction,
  expectedVersion: number,
  reason: string,
  role?: PlatformRole,
): Promise<PlatformStaff> => {
  await write(
    API.staffAction(id, action),
    { expectedRevision: expectedVersion, reason: oneLine(reason), confirm: true, ...(role ? { role: ROLE_TO_BACKEND[role] } : {}) },
    expectedVersion,
  );
  return getStaff(id);
};

// ---------------------------------------------------------------- health, audit, settings

interface BackendHealth {
  status: 'ready' | 'not_ready';
  checks: Record<string, string>;
}

const SERVICE_NAMES: Record<string, string> = { database: 'Database', redis: 'Cache and sessions' };

/** Readiness checks shown as services. The backend reports no incidents. */
export const getHealth = async (): Promise<{ services: PlatformService[]; activeIncidents: Incident[]; refreshedAt: string }> => {
  const health = await call<BackendHealth>(API.health);
  return {
    services: Object.entries(health.checks).map(([id, value]) => ({
      id,
      name: SERVICE_NAMES[id] ?? humanise(id),
      state: value === 'up' || value === 'ok' ? 'operational' : 'outage',
      availability: '',
      incidentId: null,
    })),
    activeIncidents: [],
    refreshedAt: new Date().toISOString(),
  };
};

interface BackendAuditEvent {
  id: string;
  event: string;
  institutionId: string | null;
  createdAt: string;
  actorUserId?: string | null;
  requestId?: string | null;
}

const AUDIT_TEXT = { system: 'Gale', unknownActor: 'Platform account' };

interface AuditNames {
  staff: Map<string, PlatformStaff>;
  institutions: Map<string, InstitutionView>;
}

/** Staff and institution names so audit rows read as names, not ids. */
const auditNames = async (): Promise<AuditNames> => {
  const [staff, institutions] = await Promise.all([optional(listStaff()), optional(listInstitutions())]);
  return {
    staff: new Map((staff ?? []).map((member) => [member.id, member])),
    institutions: new Map((institutions ?? []).map((item) => [item.id, item])),
  };
};

const toAuditEvent = (record: BackendAuditEvent, names: AuditNames): AuditEvent => {
  const actor = record.actorUserId ? names.staff.get(record.actorUserId) : undefined;
  const institution = record.institutionId ? names.institutions.get(record.institutionId) : undefined;
  return {
  id: record.id,
  reference: record.requestId ?? record.id.slice(0, 8),
  at: record.createdAt,
  actorName: actor?.name ?? (record.actorUserId ? AUDIT_TEXT.unknownActor : AUDIT_TEXT.system),
  actorRole: actor ? ROLE_LABELS[actor.role] : '',
  action: humanise(record.event),
  summary: '',
  targetLabel: institution?.shortName ?? '',
  institutionId: record.institutionId,
  institutionName: institution?.name ?? null,
  category: 'lifecycle',
  scope: 'platform',
  reason: null,
  result: '',
  context: [],
  };
};

export const listAudit = async (): Promise<AuditEvent[]> => {
  const [records, names] = await Promise.all([readAll<BackendAuditEvent>(API.audit), auditNames()]);
  return records.map((record) => toAuditEvent(record, names)).sort((a, b) => b.at.localeCompare(a.at));
};

export const getAuditEvent = async (id: string): Promise<AuditEvent> => {
  const [record, names] = await Promise.all([call<BackendAuditEvent>(API.auditEvent(id)), auditNames()]);
  return toAuditEvent(record, names);
};

interface BackendSettings {
  revision: number;
  pilotEndingSoonDays: number;
}

/** The backend keeps one platform setting, the pilot warning window. The rest keep their defaults. */
export const getSettings = async (): Promise<PlatformSettings> => {
  const settings = await call<BackendSettings>(API.settings);
  const defaults = settingsStore.get();
  return {
    ...defaults,
    systemBehaviour: { ...defaults.systemBehaviour, pilotReminderDays: settings.pilotEndingSoonDays },
    version: settings.revision,
  };
};

export const saveSettings = async (next: PlatformSettings, changes: string[], expectedVersion: number): Promise<PlatformSettings> => {
  await call(
    API.settings,
    {
      method: 'PATCH',
      body: {
        expectedRevision: expectedVersion,
        reason: oneLine(changes.join('; ')) || 'Platform defaults updated',
        pilotEndingSoonDays: next.systemBehaviour.pilotReminderDays,
      },
      idempotent: true,
    },
    expectedVersion,
  );
  backendChanges.notify();
  return getSettings();
};

/** The backend accepts single-line reasons of up to 400 characters. */
function oneLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, 400);
}

// ---------------------------------------------------------------- summaries built from backend lists

/** Extends the pilot end date and keeps the original start. */
export const extendPilot = async (id: string, newEnd: string, reason: string, expectedVersion: number): Promise<InstitutionView> => {
  const record = await call<BackendInstitution>(API.institution(id));
  const startsAt = record.pilotStartsAt ?? new Date().toISOString();
  return runInstitutionAction(id, 'extend-pilot', expectedVersion, reason, { window: { startsAt, endsAt: new Date(newEnd).toISOString() } });
};

/** Admits an onboarding institution, as a pilot when a window is given, otherwise straight to Active. */
export const admitInstitution = (
  id: string,
  expectedVersion: number,
  reason: string,
  window?: { startsAt: string; endsAt: string },
): Promise<InstitutionView> =>
  window ? runInstitutionAction(id, 'admit-pilot', expectedVersion, reason, { window }) : runInstitutionAction(id, 'admit-active', expectedVersion, reason);

const QUARTER_START = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), Math.floor(now.getUTCMonth() / 3) * 3, 1));
};

export const getPilotPortfolio = async (): Promise<PilotPortfolio> => {
  const institutions = await listInstitutions();
  const pilots = institutions
    .filter((item) => item.pilotTiming !== null)
    .sort((a, b) => (a.pilotDaysRemaining ?? 0) - (b.pilotDaysRemaining ?? 0));
  return {
    activePilots: institutions.filter((item) => item.lifecycle === 'pilot').length,
    endingSoon: pilots.filter((item) => item.pilotTiming === 'ending_soon').length,
    expired: pilots.filter((item) => item.pilotTiming === 'expired').length,
    convertedThisQuarter: institutions.filter(
      (item) => item.pilot?.decision === 'converted' && item.pilot.decidedAt && new Date(item.pilot.decidedAt) >= QUARTER_START(),
    ).length,
    pilots,
  };
};

/** Dashboard from institutions, staff and health. Support counts stay at zero until support is connected. */
export const getDashboard = async (): Promise<DashboardSummary> => {
  const [institutions, staff, health] = await Promise.all([listInstitutions(), optional(listStaff()), optional(getHealth())]);
  const pilots = institutions.filter((item) => item.lifecycle === 'pilot');
  const endingSoon = pilots.filter((item) => item.pilotTiming === 'ending_soon');
  const expired = pilots.filter((item) => item.pilotTiming === 'expired');
  const suspended = institutions.filter((item) => item.lifecycle === 'suspended');
  const security = (staff ?? []).filter((member) => member.mfa === 'reset_pending');
  const degraded = (health?.services ?? []).filter((service) => service.state !== 'operational');

  const attention: AttentionItem[] = [
    ...expired.map<AttentionItem>((item) => ({ id: `exp-${item.id}`, title: item.shortName, status: 'decision', tone: 'warning', area: 'pilot', target: { kind: 'pilot', institutionId: item.id } })),
    ...endingSoon.map<AttentionItem>((item) => ({ id: `end-${item.id}`, title: item.shortName, status: `ends:${item.pilotDaysRemaining ?? 0}`, tone: 'neutral', area: 'pilot', target: { kind: 'pilot', institutionId: item.id } })),
    ...suspended.map<AttentionItem>((item) => ({ id: `sus-${item.id}`, title: item.shortName, status: 'suspended', tone: 'danger', area: 'suspension', target: { kind: 'suspension', institutionId: item.id } })),
    ...security.map<AttentionItem>((member) => ({ id: `sec-${member.id}`, title: member.name, status: 'mfa', tone: 'neutral', area: 'security', target: { kind: 'staff', staffId: member.id } })),
    ...degraded.map<AttentionItem>((service) => ({ id: `svc-${service.id}`, title: service.name, status: 'degraded', tone: 'warning', area: 'health', target: { kind: 'access' } })),
  ];

  return {
    institutions: { total: institutions.length, active: institutions.filter((item) => item.lifecycle === 'active').length },
    pilots: { active: pilots.length, endingSoon: endingSoon.length },
    support: { open: 0, urgent: 0 },
    health: { degraded: degraded.length },
    attention,
    attentionCounts: { endingSoon: endingSoon.length, decisions: expired.length, suspended: suspended.length, security: security.length, health: degraded.length },
  };
};
