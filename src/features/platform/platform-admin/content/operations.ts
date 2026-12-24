import type { IncidentState } from '@/shared/types/platform';

export const HEALTH_TEXT = {
  title: 'Service health',
  description: 'Platform-level health and needs-attention visibility across core Gale services.',
  note: 'Health views expose platform service telemetry and tenant impact summaries, not routine private institution thesis content.',
  refreshed: 'Status refreshed',
} as const;

export const INCIDENT_TEXT = {
  breadcrumb: 'Health',
  description: 'Platform service incident and impact posture.',
  operatorNote: 'Operator note: continue monitoring queue drain; close the incident only after delivery returns to normal.',
  addUpdate: 'Add update',
  dialogTitle: 'Add incident update',
  dialogDescription: 'Updates appear on the incident timeline for every operator role.',
  update: 'Update',
  updatePlaceholder: 'e.g. Queue drained; delivery latency back within normal range.',
  state: 'Incident state',
  save: 'Post update',
  saved: 'Incident updated',
  resolvedToast: 'Incident resolved',
  required: 'Write a short update.',
  notFound: 'This service has no incident record.',
} as const;

export const INCIDENT_STATE_OPTIONS: readonly IncidentState[] = ['investigating', 'mitigating', 'monitoring', 'resolved'];

export const AUDIT_TEXT = {
  title: 'Platform audit',
  description: 'Cross-tenant platform administration and support governance history.',
  note: 'Platform audit covers platform-level governance. Shared tenant events are summarized; immutable private thesis content is not shown.',
  emptyTitle: 'No audit events',
  emptyText: 'Platform governance actions will be recorded here.',
  eventTitle: (reference: string) => `Audit event ${reference}`,
  eventDescription: 'Immutable platform audit event.',
  today: 'Today',
  yesterday: 'Yesterday',
  platformScope: 'Platform audit',
} as const;

export const SETTINGS_TEXT = {
  title: 'Platform settings',
  description: 'Conservative platform-wide defaults that do not override institution-owned academic policy.',
  cards: {
    security: { title: 'Security defaults', text: 'Session and privileged-action guardrails.' },
    support: { title: 'Support defaults', text: 'Technical routing and elevation guardrails.' },
    contacts: { title: 'Operator contacts', text: 'COLTEK operational contact defaults.' },
    system: { title: 'System behaviour', text: 'Supported platform-level behaviour only.' },
  },
  open: 'Open',
  ownershipTitle: 'Ownership boundary',
  ownershipText:
    'Institution terminology, academic hierarchy, programme requirements, academic deadlines, correction-routing policy, defense labels and repository defaults remain Institution Admin owned. Platform defaults must not silently override tenant policy.',
  note: 'Platform settings changes require recent privileged re-authentication and are audited.',
  contacts: {
    title: 'Operator contacts',
    description: 'Shown to institutions when they escalate to COLTEK.',
    supportEmail: 'Support email',
    securityEmail: 'Security email',
    hours: 'Escalation hours',
  },
  system: {
    title: 'System behaviour',
    description: 'Platform reminders and invitation timing.',
    pilotReminder: 'Pilot ending reminder (days before end)',
    invitationExpiry: 'Initial admin invitation expiry (hours)',
  },
  save: 'Save',
  cancel: 'Cancel',
  saved: 'Settings saved',
  invalidEmail: 'Enter a valid email address.',
  invalidNumber: 'Enter a whole number above zero.',
} as const;

export const DEFAULTS_TEXT = {
  unavailableTitle: 'Set by the platform',
  unavailableText: 'The backend applies these security and support-elevation guardrails itself and does not let them be changed here. The only adjustable platform default is the pilot warning window, on the Settings page.',
  title: 'Security & support defaults',
  description: 'Platform-wide guardrails for COLTEK operators and temporary support elevation.',
  badge: 'Platform owned',
  security: 'Security guardrails',
  elevation: 'Support elevation guardrails',
  routing: 'Support routing defaults',
  routingText:
    'Academic/process and official-record issues remain institution-owned. Genuinely technical issues may escalate to Platform Support; escalation alone grants no tenant-data access.',
  routingContact: (email: string) => `COLTEK operator contact: ${email}`,
  fields: {
    platformMfa: 'Platform MFA',
    reauth: 'Privileged re-auth window',
    inviteExpiry: 'Staff invite expiry',
    suspension: 'Suspension behaviour',
    standing: 'Standing tenant access',
    approval: 'Tenant approval',
    maxDuration: 'Default max request duration',
    extension: 'Extension',
    attribution: 'Actor attribution',
  },
  values: {
    required: 'Required',
    notPermitted: 'Not permitted',
    actualAccount: 'Actual support account',
    endSessions: 'End active sessions',
    keepSessions: 'Keep sessions until expiry',
    newRequest: 'New request required',
    extendInPlace: 'Extend in place with tenant approval',
  },
  minutes: (n: number) => `${n} minutes`,
  hours: (n: number) => `${n} ${n === 1 ? 'hour' : 'hours'}`,
  locked: 'Fixed by platform policy',
  review: 'Review changes',
  noChanges: 'No changes to review.',
  confirmTitle: 'Apply platform defaults?',
  confirmDescription: 'These defaults apply immediately to every COLTEK operator and to new support-access requests. Existing approvals are not changed.',
  confirmAction: 'Apply defaults',
  change: (label: string, from: string, to: string) => `${label}: ${from} → ${to}`,
  saved: 'Platform defaults updated',
} as const;

/** Choices offered for editable defaults. */
export const DEFAULT_OPTIONS = {
  reauthMinutes: [5, 10, 15, 30],
  inviteHours: [24, 48, 72],
  maxDurationHours: [1, 2, 4, 8],
} as const;
