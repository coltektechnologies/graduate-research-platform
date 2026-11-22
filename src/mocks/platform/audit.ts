import type { AuditEvent, PlatformSettings } from '@/shared/types/platform';
import { nowIso } from '../clock';
import { dataChanges } from '../db/emitter';
import { createId, createTable } from '../db/table';

type EventSeed = Omit<AuditEvent, 'id' | 'reference' | 'context' | 'reason' | 'result'> &
  Partial<Pick<AuditEvent, 'context' | 'reason' | 'result'>>;

let sequence = 840;

const nextReference = () => {
  sequence += 1;
  return `AUD-2026-${String(sequence).padStart(4, '0')}`;
};

const build = (seed: EventSeed, id = createId('aud')): AuditEvent => ({
  id,
  reference: nextReference(),
  context: [],
  reason: null,
  result: 'Recorded',
  ...seed,
});

const UENR = 'University of Energy and Natural Resources';

const SEED: AuditEvent[] = [
  build({ at: '2026-10-28T09:12:00Z', actorName: 'Kojo Owusu', actorRole: 'Platform Admin', action: 'Institution admin replaced', summary: 'Initial admin handed over to Adwoa Boateng', targetLabel: 'UENR', institutionId: 'inst_uenr', institutionName: UENR, category: 'lifecycle', scope: 'platform' }, 'aud_seed_01'),
  build({ at: '2026-10-30T09:00:00Z', actorName: 'Kojo Owusu', actorRole: 'Platform Admin', action: 'Pilot converted to Active', summary: 'Lifecycle: Pilot → Active', targetLabel: 'UMaT', institutionId: 'inst_umat', institutionName: 'University of Mines and Technology', category: 'lifecycle', scope: 'platform', context: ['Conversion changed tenant lifecycle status only.', 'No user recreation, workflow reset, migration or feature unlock occurred.'] }, 'aud_seed_02'),
  build({ at: '2026-11-01T09:00:00Z', actorName: 'Kojo Owusu', actorRole: 'Platform Admin', action: 'Institution suspended', summary: 'Contract renewal pending', targetLabel: 'UG', institutionId: 'inst_ug', institutionName: 'University of Ghana', category: 'lifecycle', scope: 'platform', reason: 'Contract renewal pending' }, 'aud_seed_03'),
  build({ at: '2026-11-03T09:00:00Z', actorName: 'Adwoa Boateng', actorRole: 'Institution Admin', action: 'Membership suspended', summary: 'Repository / Records Officer · temporary leave', targetLabel: 'Kojo Asare', institutionId: 'inst_uenr', institutionName: UENR, category: 'user', scope: 'tenant', reason: 'Temporary leave' }, 'aud_seed_04'),
  build({ at: '2026-11-04T11:40:00Z', actorName: 'Esi Kwarteng', actorRole: 'Graduate School Officer', action: 'Profile change approved', summary: 'Institutional email updated', targetLabel: 'PCR-0179', institutionId: 'inst_uenr', institutionName: UENR, category: 'user', scope: 'tenant' }, 'aud_seed_05'),
  build({ at: '2026-11-04T14:30:00Z', actorName: 'Adwoa Boateng', actorRole: 'Institution Admin', action: 'Support access rejected', summary: 'Requested scope is broader than needed', targetLabel: 'SAR-2026-0036', institutionId: 'inst_uenr', institutionName: UENR, category: 'support', scope: 'tenant', reason: 'Requested scope is broader than needed for this ticket.' }, 'aud_seed_06'),
  build({ at: '2026-11-05T09:00:00Z', actorName: 'Kojo Owusu', actorRole: 'Platform Admin', action: 'Institution suspended', summary: 'Commercial review: access temporarily paused', targetLabel: 'NUC', institutionId: 'inst_nuc', institutionName: 'Northern University College', category: 'lifecycle', scope: 'platform', reason: 'Commercial review' }, 'aud_seed_07'),
  build({ at: '2026-11-05T11:25:00Z', actorName: 'System', actorRole: 'Gale', action: 'Support session expired', summary: 'Thesis file metadata · 2 hours', targetLabel: 'SAR-2026-0041', institutionId: 'inst_uenr', institutionName: UENR, category: 'session', scope: 'tenant' }, 'aud_seed_08'),
  build({ at: '2026-11-09T10:00:00Z', actorName: 'Kojo Owusu', actorRole: 'Platform Admin', action: 'Tenant created', summary: 'Lifecycle: Onboarding · pilot 15 Nov to 15 Dec', targetLabel: 'UEG', institutionId: 'inst_ueg', institutionName: 'University of Example Ghana', category: 'lifecycle', scope: 'platform' }, 'aud_seed_09'),
  build({ at: '2026-11-09T14:12:00Z', actorName: 'Esi Kwarteng', actorRole: 'Graduate School Officer', action: 'Programme configuration changed', summary: 'Supervision requirements updated', targetLabel: 'MPhil Computer Science', institutionId: 'inst_uenr', institutionName: UENR, category: 'config', scope: 'tenant' }, 'aud_seed_10'),
  build({ at: '2026-11-09T16:20:00Z', actorName: 'Kojo Owusu', actorRole: 'Platform Admin', action: 'Platform account suspended', summary: 'Access review after role change', targetLabel: 'Akua Asare', institutionId: null, institutionName: null, category: 'security', scope: 'platform', reason: 'Access review after role change' }, 'aud_seed_11'),
  build({ at: '2026-11-10T08:13:00Z', actorName: 'Mavis Arthur', actorRole: 'Platform Support', action: 'Support access requested', summary: 'Notification diagnostics · 1 hour', targetLabel: 'SAR-2026-0046', institutionId: 'inst_gctu', institutionName: 'Ghana Communication Technology University', category: 'support', scope: 'platform' }, 'aud_seed_12'),
  build({ at: '2026-11-10T09:02:00Z', actorName: 'Kojo Mensah', actorRole: 'Platform Support', action: 'Support access requested', summary: 'Thesis file metadata + processing logs · 2 hours', targetLabel: 'SAR-2026-0048', institutionId: 'inst_uenr', institutionName: UENR, category: 'support', scope: 'platform' }, 'aud_seed_13'),
  build({ at: '2026-11-10T09:58:00Z', actorName: 'Kojo Owusu', actorRole: 'Platform Admin', action: 'Initial admin invitation resent', summary: 'Invitation to Dr. Esi Mensah', targetLabel: 'UEG', institutionId: 'inst_ueg', institutionName: 'University of Example Ghana', category: 'lifecycle', scope: 'platform' }, 'aud_seed_14'),
  build({ at: '2026-11-10T10:05:00Z', actorName: 'System', actorRole: 'Gale', action: 'Incident status updated', summary: 'Delivery rate improving', targetLabel: 'INC-026', institutionId: null, institutionName: null, category: 'incident', scope: 'platform' }, 'aud_seed_15'),
  build({ at: '2026-11-10T10:12:00Z', actorName: 'Dr. Kwesi Appiah', actorRole: 'Institution Admin', action: 'Support access approved', summary: 'Repository preview logs · 30 minutes', targetLabel: 'SAR-2026-0044', institutionId: 'inst_knust', institutionName: 'Kwame Nkrumah University of Science and Technology', category: 'support', scope: 'tenant' }, 'aud_seed_16'),
  build({ at: '2026-11-10T10:16:00Z', actorName: 'Kojo Mensah', actorRole: 'Platform Support', action: 'Support session activated', summary: 'Scoped session started', targetLabel: 'SAR-2026-0044', institutionId: 'inst_knust', institutionName: 'Kwame Nkrumah University of Science and Technology', category: 'session', scope: 'platform' }, 'aud_seed_17'),
  build({ at: '2026-11-10T10:24:00Z', actorName: 'Kojo Mensah', actorRole: 'Platform Support', action: 'Support session viewed record', summary: 'Failed preview event UP-8724', targetLabel: 'GR-2026-0142', institutionId: 'inst_knust', institutionName: 'Kwame Nkrumah University of Science and Technology', category: 'session', scope: 'platform' }, 'aud_seed_18'),
].reverse();

/** Immutable audit trail, newest first. */
export const auditTable = createTable<AuditEvent>('Audit event', SEED);

/** Records an audit event for an action taken now. */
export const recordAudit = (seed: Omit<EventSeed, 'at'>): AuditEvent => auditTable.insert(build({ ...seed, at: nowIso() }));

const SETTINGS: PlatformSettings = {
  security: { platformMfa: 'required', reauthWindowMinutes: 15, staffInviteExpiryHours: 48, suspensionBehaviour: 'end_sessions' },
  supportElevation: {
    standingTenantAccess: 'not_permitted',
    tenantApproval: 'required',
    maxDurationHours: 4,
    extension: 'new_request',
    auditAttribution: 'actual_account',
  },
  routing: { academicOwner: 'institution', technicalEscalation: 'platform_support', sharedInbox: 'support@coltektechnologies.io' },
  operatorContacts: {
    supportEmail: 'support@coltektechnologies.io',
    securityEmail: 'security@coltektechnologies.io',
    escalationHours: 'Monday to Friday, 08:00 to 18:00 GMT',
  },
  systemBehaviour: { pilotReminderDays: 7, invitationExpiryHours: 72 },
  version: 3,
};

let settings = structuredClone(SETTINGS);

/** Platform-wide defaults. */
export const settingsStore = {
  get: (): PlatformSettings => structuredClone(settings),
  set: (next: PlatformSettings) => {
    settings = structuredClone(next);
    dataChanges.notify();
  },
};
