import type { CorrectionRoute, DefenseOutcome, RepositoryVisibility, TenantPolicy } from '@/shared/types/platform';

export const CORRECTION_ROUTE_LABELS: Record<CorrectionRoute, string> = {
  no_correction: 'No correction cycle / proceed',
  internal_verification: 'Internal verification by default',
  external_rereview: 'External re-review by default',
  external_rereview_required: 'External re-review required',
};

export const OUTCOME_CATEGORY_LABELS: Record<DefenseOutcome['category'], string> = {
  completed: 'Complete',
  corrections: 'Corrections',
  redefense: 'Re-defense',
  failed: 'Fail',
};

export const VISIBILITY_LABELS: Record<RepositoryVisibility, string> = {
  public: 'Public',
  institution: 'Institution only',
  restricted: 'Restricted',
  embargoed: 'Embargoed',
};

export const VISIBILITY_DESCRIPTIONS: Record<RepositoryVisibility, string> = {
  public: 'Searchable/downloadable according to repository policy.',
  institution: 'Restricted to authorized institution users.',
  restricted: 'Explicit authorized users only.',
  embargoed: 'Unavailable until embargo end date / policy condition.',
};

export const WORKFLOWS_TEXT = {
  title: 'Workflows & policy',
  description: 'Configure documented institution differences without creating an unrestricted no-code engine.',
  cards: {
    terminology: { title: 'Terminology & labels', text: 'External review terminology and hierarchy labels.' },
    deadlines: { title: 'Review deadlines', text: 'Deadlines, reminders and escalation intervals.' },
    correctionRouting: { title: 'Correction routing', text: 'Internal verification or external re-review policy.' },
    defenseOutcomes: { title: 'Defense & outcomes', text: 'Defense panel rules and institution-approved outcome labels.' },
    repositoryDefaults: { title: 'Repository defaults', text: 'Visibility and embargo defaults.' },
    branding: { title: 'Branding & contacts', text: 'Institution-facing identity and support details.' },
    reminders: { title: 'Reminder rules', text: 'When automatic reminders and escalations are sent for each stage.' },
    supervision: { title: 'Supervision rule', text: 'How many supervisors each case needs and who clears internal review.' },
  },
  configure: 'Configure',
  version: (version: number) => `Policy version ${version}`,
  note: 'Configuration is limited to supported cross-institution differences; it is not an arbitrary workflow builder.',
  saveTitle: 'Save institution policy changes?',
  saveDescription: 'These values will govern future Gale behaviour for this institution. Existing historical events are not rewritten.',
  saveAction: 'Save policy',
  noChanges: 'No changes to save.',
  saved: 'Institution policy saved',
  unavailableTitle: 'Not stored by the backend yet',
  unavailableText: 'These are the platform defaults, shown for reference. The backend has no setting for this section yet, so it cannot be changed or saved here.',
  needsBackend: 'Needs backend support',
} as const;

export const TERMINOLOGY_TEXT = {
  title: 'Terminology & labels',
  description: 'Set approved institution-facing terminology while preserving canonical data semantics.',
  fields: {
    externalExaminer: 'External academic label',
    school: 'School / faculty label',
    department: 'Department label',
    programme: 'Programme label',
    researchCase: 'Research case label',
    defense: 'Defense label',
  } satisfies Record<keyof TenantPolicy['terminology'], string>,
  externalOptions: ['External Examiner', 'External Assessor', 'External Reviewer'],
  schoolOptions: ['School', 'Faculty', 'College'],
  previewTitle: 'Preview',
  preview: (label: string) =>
    `“${label}” will appear in invitations, assignment screens and user-facing messages. Underlying authorization and context semantics remain unchanged.`,
  save: 'Save terminology',
  required: 'Labels cannot be empty.',
} as const;

export const DEADLINES_TEXT = {
  title: 'Review deadlines & escalations',
  description: 'Configure default timing used by review queues, reminders and attention states.',
  fields: {
    internalReviewDays: 'Internal thesis review',
    externalInvitationDays: 'External invitation response',
    externalReportDays: 'External examination report',
    correctionVerificationDays: 'Correction verification',
  },
  days: (n: number) => `${n} days`,
  remindersTitle: 'Reminder intervals',
  reminderBefore: (n: number) => (n === 0 ? 'At deadline' : `${n} ${n === 1 ? 'day' : 'days'} before deadline`),
  overdueEvery: 'Repeat while overdue (days)',
  overdueText: (n: number) => `Every ${n} ${n === 1 ? 'day' : 'days'} while overdue`,
  escalationTitle: 'Escalation behaviour',
  escalationText:
    'Overdue external reviews become attention state Overdue and escalate to configured Graduate School roles. Reminders do not change academic decisions.',
  save: 'Save timing policy',
  invalid: 'Use a whole number of days from 1 to 120.',
  change: (label: string, from: number, to: number) => `${label}: ${from} → ${to} days`,
  overdueChange: (from: number, to: number) => `Overdue escalation: every ${from} → ${to} days`,
} as const;

export const ROUTING_TEXT = {
  title: 'External correction routing',
  description: 'Define policy for correction handling after an external report.',
  principleTitle: 'Routing principle',
  principleText:
    'An external report does not automatically create another external review. The route is determined by the external recommendation and/or institution policy.',
  sectionTitle: 'Recommendation routing',
  recommendations: {
    approved: 'Approved',
    minor: 'Approved with Minor Corrections',
    major: 'Major Corrections',
    reexamination: 'Re-examination required',
  } satisfies Record<keyof TenantPolicy['correctionRouting'], string>,
  note: 'Operational teams will confirm the applicable route at report processing; this configuration supplies the institution-approved policy default.',
  save: 'Save routing policy',
} as const;

export const OUTCOMES_TEXT = {
  title: 'Defense & outcomes',
  description: 'Configure institution defense rules, approved outcome labels and their downstream interpretation.',
  rulesTitle: 'Defense rules',
  rulesMissingTitle: 'Defense rules are not set yet',
  rulesMissingText: 'The backend blocks defense scheduling and outcomes until panel, report and re-defense rules are saved. Set them up, review the values, then save.',
  setUpRules: 'Set up defense rules',
  rulesMissing: 'Set up the defense rules before saving.',
  rulesSet: 'Defense rules set up',
  panelRequired: 'Defense panel required',
  panelMembers: 'Minimum panel members',
  presentMembers: 'Minimum members present',
  presentTooHigh: 'Members present cannot be more than the panel size.',
  officialReport: 'Official defense report required',
  reDefenseAllowed: 'Re-defense allowed',
  maximumAttempts: 'Maximum attempts',
  maximumAttemptsHint: 'Counts the first defense. Leave empty for no limit.',
  noLimit: 'No limit',
  clearanceRequired: 'Clearance required before re-defense',
  yes: 'Yes',
  no: 'No',
  label: 'Outcome label',
  note: 'Changing displayed labels must not alter the outcome selection. Recorded defense attempts and prior verdicts remain historical events.',
  save: 'Save outcomes',
  required: 'Outcome labels cannot be empty.',
} as const;

export const REPOSITORY_TEXT = {
  title: 'Repository visibility defaults',
  description: 'Set institution defaults while preserving case-specific authorized visibility decisions.',
  defaultTitle: 'Default visibility',
  defaultHint: 'Applied when a repository record has no approved case-specific visibility choice.',
  modesTitle: 'Allowed visibility modes',
  enabled: 'Enabled',
  disabled: 'Disabled',
  embargoTitle: 'Embargo defaults',
  embargoLabel: 'Default embargo duration',
  embargoNone: 'None · case-specific approved embargo may override default',
  months: (n: number) => `${n} months`,
  embargoOptions: [0, 6, 12, 24],
  save: 'Save repository policy',
  defaultMustBeEnabled: 'The default visibility must be one of the enabled modes.',
} as const;

export const BRANDING_TEXT = {
  title: 'Branding & contacts',
  description: 'Configure approved institution-facing identity and support contact information.',
  brandingTitle: 'Branding',
  logo: 'Institution logo',
  replaceLogo: 'Replace logo',
  logoHint: 'PNG or SVG, square, at least 256px.',
  logoReplaced: 'Logo preview updated',
  logoChange: 'Institution logo replaced',
  displayName: 'Display name',
  shortName: 'Short name',
  contactsTitle: 'Institution contacts',
  graduateSchoolEmail: 'Graduate school email',
  supportEmail: 'Academic process support',
  phone: 'Official phone',
  address: 'Address',
  whereTitle: 'Where these appear',
  whereText:
    'Approved branding and contacts appear on institution-facing account and support surfaces and in institution-generated communications where applicable. Branding does not alter tenant boundaries or platform ownership.',
  save: 'Save branding',
  invalidEmail: 'Enter a valid email address.',
  required: 'This field is required.',
  logoUnavailable: 'Logo upload is not available from the backend yet, so initials are shown.',
  displayNameNote: 'Recorded by the platform at onboarding. Ask platform support to change it.',
  officialEmail: 'Official contact email',
  officialEmailHint: 'Must use the institution’s approved email domain.',
  contactsUnavailable: 'Graduate School email, phone and address are not stored by the backend yet.',
} as const;

export const SUPERVISION_RULE_TEXT = {
  examiners: {
    title: 'External examiners',
    description:
      'How many external examiners a thesis needs. A count set on a programme wins, then its qualification level, then the institution default.',
    institutionDefault: 'Institution default',
    notSet: 'Not set',
    forLevel: (level: string) => `${level} theses`,
    useDefault: 'Use default',
    reasonHint: 'Recorded in the audit log.',
    invalid: 'Enter whole numbers from 1 to 20, or leave a field blank.',
    save: 'Save examiner counts',
    saved: 'Examiner counts saved',
  },
  title: 'Supervision rule',
  description: 'The default supervisor team for every research case. A programme can set its own count under Academic setup → Programmes.',
  back: 'Workflows & policy',
  notSet: 'Not set yet. Supervisors cannot be assigned until this rule, or a programme count, is configured.',
  required: 'Supervisors per case',
  primary: 'Primary supervisors (minimum)',
  primaryHint: 'At most one primary supervisor slot.',
  co: 'Co-supervisors (minimum)',
  clearance: 'Who clears internal review',
  clearanceOptions: [
    { value: 'designated_primary_supervisor', label: 'The primary supervisor' },
    { value: 'all_internal_supervisors', label: 'All internal supervisors' },
  ],
  reason: 'Reason for the change',
  reasonHint: 'Recorded in the institution audit log.',
  save: 'Save supervision rule',
  saved: 'Supervision rule saved',
  invalidCount: 'Enter at least 1 supervisor.',
  invalidMix: 'Primary and co-supervisor minimums cannot exceed the number of supervisors.',
  reasonRequired: 'Give a reason for the change.',
  conflict: 'The configuration changed since you opened it. It has been reloaded; review and save again.',
} as const;
