import { ENDPOINTS, resolveInstitutionId } from '@/shared/api';
import type {
  AcademicYear,
  CorrectionRoute,
  Department,
  Membership,
  MembershipState,
  OfficialField,
  Programme,
  ProfileChangeRequest,
  QualificationLevel,
  School,
  TenantPolicy,
  TenantRole,
} from '@/shared/types/platform';
import { backendChanges, call, humanise, oneLine, optional, readAll } from '@/features/platform/live/request';
import type { InstitutionDashboard, InviteMemberInput, MembershipView, ProfileChangeView } from '@/features/platform/institution-admin/types';


/*
 * Institution Admin on the Gale backend.
 * Backend records are converted here to the shapes the screens already use.
 * Every call is scoped to the institution chosen at sign-in.
 */

const API = ENDPOINTS.platform.institutionAdmin;

export const subscribeToBackend = backendChanges.subscribe;

const NOT_SELECTED = 'No institution workspace is selected for this tab.';

const requireInstitution = async (): Promise<string> => {
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error(NOT_SELECTED);
  return institutionId;
};

type Method = 'POST' | 'PATCH' | 'DELETE';

/** Sends a write with CSRF and a retry key, then tells open screens to reload. */
async function write<T>(path: string, body: unknown, expectedVersion?: number, method: Method = 'POST'): Promise<T> {
  const institutionId = await requireInstitution();
  const result = await call<T>(path, { method, body, idempotent: true, institutionId }, expectedVersion);
  backendChanges.notify();
  return result;
}

const read = async <T>(path: string): Promise<T> => call<T>(path, { institutionId: await requireInstitution() });

const readList = async <T>(path: string, query: Record<string, string | undefined> = {}): Promise<T[]> =>
  readAll<T>(path, query, await requireInstitution());

/** Record revisions, kept so updates can send the revision they were based on. */
const revisions = new Map<string, number>();
const remember = <T extends { id: string; revision: number }>(record: T): T => {
  revisions.set(record.id, record.revision);
  return record;
};
const revisionOf = (id: string): number => revisions.get(id) ?? 1;

// ---------------------------------------------------------------- academic structure

type Status = 'active' | 'deactivated';

interface BackendSchool {
  id: string;
  code: string;
  revision: number;
  name: string;
  status: Status;
}

interface BackendDepartment extends BackendSchool {
  schoolId: string;
}

interface BackendProgramme extends BackendSchool {
  departmentId: string;
  qualificationLevel: string;
  requiredSupervisorCount: number | null;
  /** Programme examiner-count override (1–20); null inherits the applicable policy. */
  requiredExaminerCount?: number | null;
}

interface BackendYear {
  id: string;
  code: string;
  revision: number;
  label: string;
  startsOn: string;
  endsOn: string;
  isCurrent: boolean;
}

export const listSchools = async (): Promise<School[]> =>
  (await readList<BackendSchool>(API.schools(await requireInstitution()))).map(remember).map((item) => ({ id: item.id, name: item.name, code: item.code, active: item.status === 'active' }));

export const listDepartments = async (): Promise<Department[]> =>
  (await readList<BackendDepartment>(API.departments(await requireInstitution())))
    .map(remember)
    .map((item) => ({ id: item.id, schoolId: item.schoolId, name: item.name, code: item.code, active: item.status === 'active' }));

/** Fields the backend keeps for a programme. Review rules live in the institution configuration. */
const toProgramme = (item: BackendProgramme): Programme => ({
  id: item.id,
  departmentId: item.departmentId,
  name: item.name,
  code: item.code,
  level: item.qualificationLevel as QualificationLevel,
  active: item.status === 'active',
  minimumSupervisors: item.requiredSupervisorCount ?? 0,
  examinerCount: item.requiredExaminerCount ?? null,
  supervisorCategories: ['primary'],
  internalReviewRequirement: 'all_reviewers',
  correctionReviewDays: 14,
  version: item.revision,
});

export const listProgrammes = async (): Promise<Programme[]> =>
  (await readList<BackendProgramme>(API.programmes(await requireInstitution()))).map(remember).map(toProgramme);

export const getProgramme = async (id: string): Promise<Programme> => toProgramme(remember(await read<BackendProgramme>(API.programme(await requireInstitution(), id))));

const today = () => new Date().toISOString().slice(0, 10);

const yearStatus = (year: BackendYear): AcademicYear['status'] => {
  if (year.isCurrent) return 'current';
  return year.endsOn < today() ? 'closed' : 'upcoming';
};

export const listAcademicYears = async (): Promise<AcademicYear[]> => {
  const institutionId = await requireInstitution();
  const years = await readList<BackendYear>(API.academicYears(institutionId));
  const terms = await Promise.all(years.map((year) => optional(readList<BackendYear>(API.terms(institutionId, year.id)))));
  return years
    .map((year, index) => ({
      id: year.id,
      name: year.label,
      start: year.startsOn,
      end: year.endsOn,
      status: yearStatus(year),
      terms: (terms[index] ?? []).map((term) => ({ name: term.label, start: term.startsOn, end: term.endsOn })),
    }))
    .sort((a, b) => b.start.localeCompare(a.start));
};

/** Creates or updates a school. Turning one off deactivates it; the backend has no reactivation. */
export const saveSchool = async (input: { name: string; code: string; active: boolean }, current?: School): Promise<School> => {
  const institutionId = await requireInstitution();
  if (!current) {
    const created = remember(await write<BackendSchool>(API.schools(institutionId), { code: input.code.trim(), name: input.name.trim() }));
    return { id: created.id, name: created.name, code: created.code, active: true };
  }
  const path = API.school(institutionId, current.id);
  let revision = revisionOf(current.id);
  if (input.name.trim() !== current.name) {
    revision = remember(await write<BackendSchool>(path, { action: 'update', expectedRevision: revision, name: input.name.trim() }, revision, 'PATCH')).revision;
  }
  if (!input.active && current.active) await write(path, { action: 'deactivate', expectedRevision: revision }, revision, 'PATCH');
  return { ...current, name: input.name.trim(), active: input.active };
};

export const saveDepartment = async (input: { name: string; code: string; schoolId: string; active: boolean }, current?: Department): Promise<Department> => {
  const institutionId = await requireInstitution();
  if (!current) {
    const created = remember(
      await write<BackendDepartment>(API.departments(institutionId), { code: input.code.trim(), name: input.name.trim(), schoolId: input.schoolId }),
    );
    return { id: created.id, schoolId: created.schoolId, name: created.name, code: created.code, active: true };
  }
  const path = API.department(institutionId, current.id);
  let revision = revisionOf(current.id);
  if (input.name.trim() !== current.name) {
    revision = remember(await write<BackendDepartment>(path, { action: 'update', expectedRevision: revision, name: input.name.trim() }, revision, 'PATCH')).revision;
  }
  if (!input.active && current.active) await write(path, { action: 'deactivate', expectedRevision: revision }, revision, 'PATCH');
  return { ...current, name: input.name.trim(), active: input.active };
};

export const createProgramme = async (input: { name: string; code: string; level: string; departmentId: string }): Promise<Programme> => {
  const institutionId = await requireInstitution();
  const created = await write<BackendProgramme>(API.programmes(institutionId), {
    code: input.code.trim(),
    name: input.name.trim(),
    departmentId: input.departmentId,
    qualificationLevel: input.level,
  });
  return toProgramme(remember(created));
};

/** Saves the supervisor count, and deactivates the programme when it is switched off. */
export const saveProgrammeConfig = async (
  id: string,
  config: { active: boolean; minimumSupervisors: number; examinerCount?: number | null },
  expectedVersion: number,
): Promise<Programme> => {
  const institutionId = await requireInstitution();
  const path = API.programme(institutionId, id);
  let saved = await write<BackendProgramme>(
    path,
    {
      action: 'update',
      expectedRevision: expectedVersion,
      requiredSupervisorCount: config.minimumSupervisors || null,
      ...(config.examinerCount === undefined ? {} : { requiredExaminerCount: config.examinerCount }),
    },
    expectedVersion,
    'PATCH',
  );
  if (!config.active && saved.status === 'active') {
    saved = await write<BackendProgramme>(path, { action: 'deactivate', expectedRevision: saved.revision }, saved.revision, 'PATCH');
  }
  return toProgramme(remember(saved));
};

/** "2026/2027" → "2026-2027", a code the backend accepts. */
const toCode = (value: string) => value.trim().replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'YEAR';

/** Creates the year with two semesters, as the screens describe. */
export const createAcademicYear = async (input: { name: string; start: string; end: string }): Promise<AcademicYear> => {
  const institutionId = await requireInstitution();
  const startsOn = input.start.slice(0, 10);
  const endsOn = input.end.slice(0, 10);
  const year = await write<BackendYear>(API.academicYears(institutionId), { code: toCode(input.name), label: input.name.trim(), startsOn, endsOn });
  const middle = new Date((new Date(startsOn).getTime() + new Date(endsOn).getTime()) / 2);
  const firstEnd = middle.toISOString().slice(0, 10);
  const secondStart = new Date(middle.getTime() + 86_400_000).toISOString().slice(0, 10);
  const semesters = [
    { code: 'S1', label: 'Semester 1', startsOn, endsOn: firstEnd },
    { code: 'S2', label: 'Semester 2', startsOn: secondStart, endsOn },
  ];
  for (const semester of semesters) await write(API.terms(institutionId, year.id), semester);
  return {
    id: year.id,
    name: year.label,
    start: startsOn,
    end: endsOn,
    status: yearStatus(year),
    terms: semesters.map((term) => ({ name: term.label, start: term.startsOn, end: term.endsOn })),
  };
};

// ---------------------------------------------------------------- configuration

export type ClearanceMode = 'all_internal_supervisors' | 'designated_primary_supervisor';

/** Institution-wide supervision default. Null fields mean "not set", so assignment stays blocked unless a programme sets its own count. */
export interface SupervisionRule {
  requiredSupervisorCount: number | null;
  primaryMinimum: number | null;
  coSupervisorMinimum: number | null;
  clearance: ClearanceMode | null;
  /** External examiners a thesis needs by default (1–20); null when not configured. */
  examinerDefault: number | null;
  /** Examiner counts per qualification level, e.g. { PhD: 3 }. Programmes may override both. */
  examinerOverrides: Record<string, number>;
  /** Configuration revision the rule was read at; null before the first configuration write. */
  revision: number | null;
}

interface BackendSupervision {
  revision: number | null;
  supervision: {
    institutionDefault: {
      requiredSupervisorCount: number | null;
      categories: { primaryMinimum: number; coSupervisorMinimum: number } | null;
      clearance: ClearanceMode | null;
    };
  };
  externalExamination?: { institutionDefault: number | null; qualificationOverrides: Record<string, number> } | null;
}

export const getSupervisionRule = async (): Promise<SupervisionRule> => {
  const config = await read<BackendSupervision>(API.configuration(await requireInstitution()));
  const rule = config.supervision.institutionDefault;
  return {
    requiredSupervisorCount: rule.requiredSupervisorCount,
    primaryMinimum: rule.categories?.primaryMinimum ?? null,
    coSupervisorMinimum: rule.categories?.coSupervisorMinimum ?? null,
    clearance: rule.clearance,
    examinerDefault: config.externalExamination?.institutionDefault ?? null,
    examinerOverrides: config.externalExamination?.qualificationOverrides ?? {},
    revision: config.revision,
  };
};

/**
 * Saves how many external examiners a thesis needs: the institution default and
 * per-qualification overrides. A programme's own count still takes precedence.
 */
export const saveExaminerRule = async (
  input: { institutionDefault: number | null; qualificationOverrides: Record<string, number> },
  reason: string,
  revision: number | null,
): Promise<void> => {
  await write(
    API.configuration(await requireInstitution()),
    { expectedRevision: revision, reason: oneLine(reason, 240) || undefined, patch: { externalExamination: input } },
    revision ?? 0,
    'PATCH',
  );
};

/** Supervision and review settings that apply to one programme, and where they come from. */
export interface ProgrammePolicy {
  primaryMinimum: number | null;
  coSupervisorMinimum: number | null;
  clearance: ClearanceMode | null;
  /** qualification: a policy for this qualification level; institution: the institution default; null: nothing set. */
  source: 'qualification' | 'institution' | null;
  reviewDays: number | null;
}

interface BackendQualificationPolicy {
  key: string;
  programmeLabels: string[];
  categories: { primaryMinimum: number; coSupervisorMinimum: number } | null;
  clearance: ClearanceMode | null;
}

/**
 * Reads the categories, clearance and review timing that apply to a programme.
 * The backend keeps these on the institution configuration: a qualification
 * policy matching the programme's qualification level wins, then the
 * institution default. Each null field inherits on its own.
 */
export const getProgrammePolicy = async (qualificationLevel: string): Promise<ProgrammePolicy> => {
  const config = await read<{
    supervision: BackendSupervision['supervision'] & { qualificationPolicies?: BackendQualificationPolicy[] | null };
    internalReviewTiming: { durationDays: number | null } | null;
  }>(API.configuration(await requireInstitution()));
  const fallback = config.supervision.institutionDefault;
  const level = qualificationLevel.trim().toLowerCase();
  const match = (config.supervision.qualificationPolicies ?? []).find((policy) => policy.programmeLabels.some((label) => label.trim().toLowerCase() === level));
  const categories = match?.categories ?? fallback.categories;
  const clearance = match?.clearance ?? fallback.clearance;
  return {
    primaryMinimum: categories?.primaryMinimum ?? null,
    coSupervisorMinimum: categories?.coSupervisorMinimum ?? null,
    clearance,
    source: match && (match.categories || match.clearance) ? 'qualification' : categories || clearance ? 'institution' : null,
    reviewDays: config.internalReviewTiming?.durationDays ?? null,
  };
};

/**
 * Saves the institution-wide supervision default. The backend requires a reason
 * for supervision changes and may ask for recent verification. Programme
 * overrides (Academic setup → Programmes) still take precedence.
 */
export const saveSupervisionRule = async (
  input: { requiredSupervisorCount: number; primaryMinimum: number; coSupervisorMinimum: number; clearance: ClearanceMode },
  reason: string,
  revision: number | null,
): Promise<void> => {
  await write(
    API.configuration(await requireInstitution()),
    {
      expectedRevision: revision,
      reason: oneLine(reason, 240),
      patch: {
        supervision: {
          institutionDefault: {
            requiredSupervisorCount: input.requiredSupervisorCount,
            categories: { primaryMinimum: input.primaryMinimum, coSupervisorMinimum: input.coSupervisorMinimum },
            clearance: input.clearance,
          },
        },
      },
    },
    revision ?? 0,
    'PATCH',
  );
};


interface Label {
  singular: string;
  plural: string;
}

interface BackendConfiguration {
  displayName: string;
  revision: number | null;
  presentation: { brandingName: string; labels: { school: Label; term: Label; externalReviewer: Label } };
  branding: { brandingName: string | null; officialContactEmail: string | null; officialDomain: string | null };
  internalReviewTiming: { durationDays: number | null; dueSoonDays: number | null };
  reminderRules: { kind: string; beforeDueDays: number | null; overdueRepeatDays: number | null }[];
  correctionRouting: { outcomeRoutes: { outcome: string; route: 'internal_verification' | 'external_re_review' }[] } | null;
  defensePolicy: BackendDefensePolicy | null;
}

/** Policy sections the backend stores. The others keep their defaults and are hidden on screen. */
export const SUPPORTED_POLICY_SECTIONS = ['terminology', 'deadlines', 'correctionRouting', 'defenseOutcomes', 'branding'] as const;

/** Backend outcome keys, in display order, with the screen id each one maps to. */
const OUTCOME_KEYS = [
  ['pass', 'out_pass'],
  ['pass_minor_corrections', 'out_minor'],
  ['pass_major_corrections', 'out_major'],
  ['re_defense_required', 'out_redefense'],
  ['fail', 'out_fail'],
] as const;

interface BackendDefensePolicy {
  panelRequired: boolean;
  minimumPanelMembers: number;
  minimumPresentMembers: number;
  officialReportRequired: boolean;
  outcomeLabels: Record<string, string>;
  reDefense: { allowed: boolean; maximumAttempts: number | null; clearanceRequired: boolean };
}

const toDefense = (policy: BackendDefensePolicy | null, defaults: TenantPolicy['defenseOutcomes']): TenantPolicy['defenseOutcomes'] => ({
  outcomes: OUTCOME_KEYS.map(([key, id]) => {
    const fallback = defaults.outcomes.find((item) => item.id === id);
    return {
      id,
      label: policy?.outcomeLabels[key] ?? fallback?.label ?? key,
      category: fallback?.category ?? 'failed',
      meaning: fallback?.meaning ?? '',
    };
  }),
  rules: policy
    ? {
        panelRequired: policy.panelRequired,
        minimumPanelMembers: policy.minimumPanelMembers,
        minimumPresentMembers: policy.minimumPresentMembers,
        officialReportRequired: policy.officialReportRequired,
        reDefenseAllowed: policy.reDefense.allowed,
        reDefenseMaximumAttempts: policy.reDefense.maximumAttempts,
        reDefenseClearanceRequired: policy.reDefense.clearanceRequired,
      }
    : null,
});

const ROUTE_KEYS = ['approved', 'minor', 'major', 'reexamination'] as const;

const fromRoute = (route: 'internal_verification' | 'external_re_review' | undefined, fallback: CorrectionRoute): CorrectionRoute =>
  route === 'internal_verification' ? 'internal_verification' : route === 'external_re_review' ? 'external_rereview' : fallback;

/** Starting values for the policy fields the backend does not return. Overwritten by every field it does return. */
const POLICY_DEFAULTS: TenantPolicy = {
  id: '',
  terminology: { externalExaminer: 'External Examiner', school: 'School', department: 'Department', programme: 'Programme', researchCase: 'Research case', defense: 'Defense' },
  deadlines: { internalReviewDays: 14, externalInvitationDays: 7, externalReportDays: 30, correctionVerificationDays: 7, reminderDays: [7, 2, 0], overdueEveryDays: 3 },
  correctionRouting: { approved: 'no_correction', minor: 'internal_verification', major: 'external_rereview', reexamination: 'external_rereview_required' },
  // The five outcomes the backend defines (OUTCOME_KEYS). Labels are replaced by the institution's saved labels.
  defenseOutcomes: {
    outcomes: [
      { id: 'out_pass', label: 'Pass', category: 'completed', meaning: 'No mandatory post-defense correction stage.' },
      { id: 'out_minor', label: 'Pass with Minor Corrections', category: 'corrections', meaning: 'Requires post-defense correction clearance.' },
      { id: 'out_major', label: 'Pass with Major Corrections', category: 'corrections', meaning: 'Requires post-defense correction clearance.' },
      { id: 'out_redefense', label: 'Re-defense Required', category: 'redefense', meaning: 'Opens the path to a later defense attempt.' },
      { id: 'out_fail', label: 'Fail', category: 'failed', meaning: 'Ends the defense path without a further attempt.' },
    ],
    rules: null,
  },
  repository: { defaultVisibility: 'institution', enabled: { public: true, institution: true, restricted: true, embargoed: true }, embargoDefaultMonths: 0 },
  branding: { displayName: '', shortName: '', logoInitials: '', logoUrl: null, graduateSchoolEmail: '', supportEmail: '', phone: '', address: '' },
  version: 0,
};

export const getPolicy = async (): Promise<TenantPolicy> => {
  const config = await read<BackendConfiguration>(API.configuration(await requireInstitution()));
  const defaults = structuredClone(POLICY_DEFAULTS);
  const routes = new Map((config.correctionRouting?.outcomeRoutes ?? []).map((item) => [item.outcome, item.route]));
  const review = config.reminderRules.find((rule) => rule.kind === 'internal_review');
  return {
    ...defaults,
    terminology: {
      ...defaults.terminology,
      school: config.presentation.labels.school.singular,
      externalExaminer: config.presentation.labels.externalReviewer.singular,
    },
    deadlines: {
      ...defaults.deadlines,
      internalReviewDays: config.internalReviewTiming.durationDays ?? defaults.deadlines.internalReviewDays,
      reminderDays: review?.beforeDueDays ? [review.beforeDueDays] : defaults.deadlines.reminderDays,
      overdueEveryDays: review?.overdueRepeatDays ?? defaults.deadlines.overdueEveryDays,
    },
    correctionRouting: {
      approved: defaults.correctionRouting.approved,
      minor: fromRoute(routes.get('minor'), defaults.correctionRouting.minor),
      major: fromRoute(routes.get('major'), defaults.correctionRouting.major),
      reexamination: fromRoute(routes.get('reexamination'), defaults.correctionRouting.reexamination),
    },
    defenseOutcomes: toDefense(config.defensePolicy, defaults.defenseOutcomes),
    branding: {
      ...defaults.branding,
      displayName: config.displayName,
      shortName: config.branding.brandingName ?? config.presentation.brandingName,
      logoInitials: initialsOf(config.branding.brandingName ?? config.presentation.brandingName ?? config.displayName),
      logoUrl: null,
      supportEmail: config.branding.officialContactEmail ?? defaults.branding.supportEmail,
    },
    version: config.revision ?? 0,
  };
};

/** Logo stand-in: a short name is used as is, a long one becomes its initials. */
const initialsOf = (name: string): string => {
  const trimmed = name.trim();
  if (trimmed.length <= 6 && !trimmed.includes(' ')) return trimmed.toUpperCase();
  return trimmed
    .split(/\s+/)
    .filter((word) => /^[A-Z]/.test(word))
    .map((word) => word[0])
    .join('')
    .slice(0, 6);
};

const plural = (value: string) => (value.endsWith('s') ? value : `${value}s`);

/** Builds the configuration patch for one policy section. */
const patchFor = (section: string, value: unknown): Record<string, unknown> | null => {
  if (section === 'terminology') {
    const terms = value as TenantPolicy['terminology'];
    return {
      terminology: {
        school: { singular: terms.school, plural: plural(terms.school) },
        externalReviewer: { singular: terms.externalExaminer, plural: plural(terms.externalExaminer) },
      },
    };
  }
  if (section === 'deadlines') {
    const deadlines = value as TenantPolicy['deadlines'];
    return { internalReviewTiming: { durationDays: deadlines.internalReviewDays, dueSoonDays: Math.min(...deadlines.reminderDays, deadlines.internalReviewDays) } };
  }
  if (section === 'correctionRouting') {
    const routing = value as TenantPolicy['correctionRouting'];
    const outcomeRoutes = ROUTE_KEYS.filter((key) => routing[key] !== 'no_correction').map((key) => ({
      outcome: key,
      route: routing[key] === 'internal_verification' ? 'internal_verification' : 'external_re_review',
    }));
    return { correctionRouting: { outcomeRoutes } };
  }
  if (section === 'defenseOutcomes') {
    const { outcomes, rules } = value as TenantPolicy['defenseOutcomes'];
    // The backend stores the whole defense policy at once, so the rules travel with the labels.
    if (!rules) return null;
    const label = (id: string) => outcomes.find((item) => item.id === id)?.label.trim() ?? '';
    return {
      defensePolicy: {
        panelRequired: rules.panelRequired,
        minimumPanelMembers: rules.minimumPanelMembers,
        minimumPresentMembers: rules.minimumPresentMembers,
        officialReportRequired: rules.officialReportRequired,
        outcomeLabels: Object.fromEntries(OUTCOME_KEYS.map(([key, id]) => [key, label(id)])),
        reDefense: {
          allowed: rules.reDefenseAllowed,
          maximumAttempts: rules.reDefenseAllowed ? rules.reDefenseMaximumAttempts : null,
          clearanceRequired: rules.reDefenseClearanceRequired,
        },
      },
    };
  }
  if (section === 'branding') {
    const branding = value as TenantPolicy['branding'];
    return { branding: { brandingName: branding.shortName.trim() || null, officialContactEmail: branding.supportEmail.trim() } };
  }
  return null;
};

export const savePolicySection = async (section: string, value: unknown, changes: string[], expectedVersion: number): Promise<TenantPolicy> => {
  const patch = patchFor(section, value);
  if (patch) {
    await write(
      API.configuration(await requireInstitution()),
      { expectedRevision: expectedVersion || null, patch, reason: oneLine(changes.join('; '), 240) || undefined },
      expectedVersion,
      'PATCH',
    );
  }
  return getPolicy();
};

// ---------------------------------------------------------------- users

export const BACKEND_ROLES = {
  institution_admin: 'Institution Admin',
  graduate_school_admin: 'Graduate School Administrator',
  graduate_school_staff: 'Graduate School Staff',
  graduate_school_management: 'Graduate School Management',
  title_amendment_finalizer: 'Title Amendment Finaliser',
  academic_final_approver: 'Academic Final Approver',
  repository_officer: 'Repository / Records Officer',
  hold_manager: 'Hold Manager',
  graduation_officer: 'Graduation Officer',
  academic_coordinator: 'Academic Coordinator',
  report_exporter: 'Report Exporter',
  academic_directory_reader: 'Academic Directory Reader',
  submission_validation_queue_reader: 'Submission Validation Reader',
  support_handler: 'Support Handler',
} as const;

type BackendRole = keyof typeof BACKEND_ROLES;

const ACADEMIC_ROLES: readonly BackendRole[] = ['academic_coordinator', 'academic_directory_reader'];

/** Refused at institution and school scope ("Current institution authority is required"); allowed for a department or programme. */
const UNIT_ROLES: readonly BackendRole[] = ['academic_coordinator'];

/** Roles an Institution Admin can grant. Students, supervisors and examiners join through academic workflows. */
export const LIVE_ROLES: TenantRole[] = (Object.keys(BACKEND_ROLES) as BackendRole[]).map((id) => ({
  id,
  label: BACKEND_ROLES[id],
  scopeLabel: UNIT_ROLES.includes(id) ? 'Department or programme' : 'Institution',
  group: ACADEMIC_ROLES.includes(id) ? 'academic' : 'administration',
  needsUnit: UNIT_ROLES.includes(id),
}));

/**
 * Since the December 2026 API update these are the only roles an invitation can start with
 * (POST /institution-users/invitations) and the only ones POST /institution-users/{id}/roles
 * accepts. Academic Final Approver, Graduation Officer, Hold Manager and Title Amendment
 * Finaliser can no longer be given: their work moved to Graduate School Staff and Administrators.
 */
export const INVITE_ROLE_IDS: readonly string[] = [
  'institution_admin',
  'graduate_school_admin',
  'graduate_school_staff',
  'graduate_school_management',
  'academic_coordinator',
  'repository_officer',
];
export const ASSIGN_ROLE_IDS: readonly string[] = [
  ...INVITE_ROLE_IDS,
  'academic_directory_reader',
  'submission_validation_queue_reader',
  'report_exporter',
  'support_handler',
];

export type RoleScope = { kind: 'institution' } | { kind: 'school' | 'department' | 'programme'; id: string };

/** Roles the signed-in person may give at this scope: personnel roles and extra responsibilities. */
export async function getRoleOptions(scope: RoleScope): Promise<{ personnel: string[]; responsibilities: string[] }> {
  const data = await call<{ personnel: { key: string }[]; responsibilities: { key: string }[] }>(API.userRoleOptions, {
    institutionId: await requireInstitution(),
    query: { kind: scope.kind, id: scope.kind === 'institution' ? undefined : scope.id },
  });
  return { personnel: data.personnel.map((item) => item.key), responsibilities: data.responsibilities.map((item) => item.key) };
}

/** A department or programme chosen for a role that needs one. */
export interface UnitScope { kind: 'department' | 'programme'; id: string }

type ScopeKind = 'institution' | 'school' | 'department' | 'programme';

interface Assignment {
  id: string;
  role: BackendRole;
  scope: { kind: ScopeKind; id?: string };
  grantedAt: string;
  revokedAt: string | null;
}

interface BackendMembership {
  id: string;
  status: MembershipState;
  revision: number;
  name: string | null;
  roles: Assignment[];
  history?: { action: 'suspend' | 'reactivate' | 'deactivate'; occurredAt: string; reason: string; revision: number }[];
}

/** Current role assignments per membership, needed to revoke a role. */
const assignments = new Map<string, Assignment[]>();

const HISTORY_TEXT = { suspend: 'Suspended', reactivate: 'Reactivated', deactivate: 'Deactivated' } as const;

const scopeLabel = (scope: Assignment['scope'], names: Map<string, string>) =>
  scope.kind === 'institution' ? 'Institution-wide' : (names.get(scope.id ?? '') ?? humanise(scope.kind));

const toMembership = (record: BackendMembership, institutionId: string, names: Map<string, string>): MembershipView => {
  const active = record.roles.filter((role) => !role.revokedAt);
  assignments.set(record.id, active);
  const history = record.history ?? [];
  const last = (action: 'suspend' | 'deactivate') => [...history].reverse().find((entry) => entry.action === action);
  const suspended = record.status === 'suspended' ? last('suspend') : undefined;
  const deactivated = record.status === 'deactivated' ? last('deactivate') : undefined;
  const granted = active.map((role) => role.grantedAt).sort();
  const membership: Membership = {
    id: record.id,
    institutionId,
    // The backend sends no name for some members (for example before they accept): show their role instead of a blank heading.
    name: record.name ?? (active[0] ? `${BACKEND_ROLES[active[0].role] ?? humanise(active[0].role)} (name not on record)` : 'Member (name not on record)'),
    email: '',
    roleIds: active.map((role) => role.role),
    unit: active[0] ? scopeLabel(active[0].scope, names) : '',
    scope: [...new Set(active.map((role) => scopeLabel(role.scope, names)))].join(' · '),
    state: record.status,
    memberSince: granted[0] ?? '',
    rolesGrantedAt: granted.at(-1) ?? '',
    invitationExpiresAt: null,
    welcomeNote: null,
    suspension: suspended ? { at: suspended.occurredAt, reason: suspended.reason, by: '' } : null,
    deactivation: deactivated ? { at: deactivated.occurredAt, reason: deactivated.reason, by: '' } : null,
    history: [...history].reverse().map((entry, index) => ({ id: `${record.id}-${index}`, at: entry.occurredAt, text: `${HISTORY_TEXT[entry.action]} · ${entry.reason}` })),
    version: record.revision,
  };
  return { ...membership, roles: LIVE_ROLES.filter((role) => membership.roleIds.includes(role.id)) };
};

/** School, department and programme names, so scopes read as names. */
const unitNames = async (): Promise<Map<string, string>> => {
  const [schools, departments, programmes] = await Promise.all([optional(listSchools()), optional(listDepartments()), optional(listProgrammes())]);
  return new Map([...(schools ?? []), ...(departments ?? []), ...(programmes ?? [])].map((item) => [item.id, item.name]));
};

export const listMemberships = async (): Promise<MembershipView[]> => {
  const institutionId = await requireInstitution();
  const [records, names] = await Promise.all([readList<BackendMembership>(API.users), unitNames()]);
  return records.map((record) => toMembership(record, institutionId, names));
};

export const getMembership = async (id: string): Promise<MembershipView> => {
  const institutionId = await requireInstitution();
  const [record, names] = await Promise.all([read<BackendMembership>(API.user(id)), unitNames()]);
  return toMembership(record, institutionId, names);
};

/** Turns the form's unit and department names into a backend scope. */
const scopeFor = async (unit: string, scope: string): Promise<Assignment['scope']> => {
  const [schools, departments] = await Promise.all([listSchools(), listDepartments()]);
  const department = departments.find((item) => item.name === scope);
  if (department) return { kind: 'department', id: department.id };
  const school = schools.find((item) => item.name === unit);
  if (school) return { kind: 'school', id: school.id };
  return { kind: 'institution' };
};

/** Sends the invitation, then opens the new membership when it can be found. */
export const inviteMember = async (input: InviteMemberInput): Promise<Membership> => {
  const name = input.name.trim();
  await write(API.userInvitations, {
    email: input.email.trim().toLowerCase(),
    recipientName: name,
    role: input.roleId,
    scope: input.scopeRef ?? (await scopeFor(input.unit, input.scope)),
  });
  const members = await optional(listMemberships());
  const created = members?.find((item) => item.state === 'invited' && item.name === name);
  return created ?? { ...toMembership({ id: '', status: 'invited', revision: 1, name, roles: [] }, '', new Map()) };
};

/** Adds and removes role assignments one at a time, carrying the membership revision forward. */
export const updateRoles = async (id: string, roleIds: string[], expectedVersion: number, units: Record<string, UnitScope> = {}): Promise<Membership> => {
  const current = assignments.get(id) ?? [];
  let revision = expectedVersion;
  for (const assignment of current.filter((item) => !roleIds.includes(item.role))) {
    const result = await write<{ membershipRevision: number }>(API.userRole(id, assignment.id), { expectedRevision: revision, reason: 'role_removed' }, revision, 'DELETE');
    revision = result.membershipRevision;
  }
  const held = current.map((item) => item.role as string);
  for (const role of roleIds.filter((item) => !held.includes(item))) {
    const result = await write<{ membershipRevision: number }>(API.userRoles(id), { role, scope: units[role] ?? { kind: 'institution' }, expectedRevision: revision }, revision);
    revision = result.membershipRevision;
  }
  return getMembership(id);
};

export const runMemberAction = async (id: string, action: 'suspend' | 'reactivate' | 'deactivate', reason: string, expectedVersion: number): Promise<Membership> => {
  await write(API.userAction(id, action), { expectedRevision: expectedVersion, reason: oneLine(reason, 240) }, expectedVersion);
  return getMembership(id);
};

// ---------------------------------------------------------------- profile change requests

type BackendField = 'officialName' | 'institutionalEmail' | 'title' | 'staffIdentifier' | 'departmentId';

interface BackendChange {
  id: string;
  subjectMembershipId: string;
  field: BackendField;
  proposedValue: string;
  reason: string;
  createdAt: string;
  status: ProfileChangeRequest['status'];
  decisionReason: string | null;
  decidedAt: string | null;
  revision: number;
  currentValue?: string | null;
}

const FIELD_LABELS: Record<BackendField, string> = {
  officialName: 'Official name',
  institutionalEmail: 'Institution email',
  title: 'Official title',
  staffIdentifier: 'Staff ID',
  departmentId: 'Department',
};

const FIELD_MAP: Record<BackendField, OfficialField> = {
  officialName: 'officialName',
  institutionalEmail: 'institutionalEmail',
  title: 'staffTitle',
  staffIdentifier: 'staffTitle',
  departmentId: 'department',
};

const toChange = (record: BackendChange, institutionId: string, members: Map<string, MembershipView>, names: Map<string, string>): ProfileChangeView => {
  const member = members.get(record.subjectMembershipId);
  const value = (text: string | null | undefined) => (record.field === 'departmentId' ? (names.get(text ?? '') ?? text ?? '') : (text ?? ''));
  return {
    id: record.id,
    reference: `PCR-${record.id.slice(-6).toUpperCase()}`,
    institutionId,
    userId: record.subjectMembershipId,
    userName: member?.name ?? '',
    userRole: member?.roles[0]?.label ?? '',
    field: FIELD_MAP[record.field],
    fieldLabel: FIELD_LABELS[record.field],
    currentValue: value(record.currentValue),
    requestedValue: value(record.proposedValue),
    reason: record.reason,
    submittedAt: record.createdAt,
    status: record.status,
    decisionNote: record.decisionReason,
    decidedBy: null,
    decidedAt: record.decidedAt,
    supportingNote: null,
  };
};

const changeContext = async () => {
  const [members, names] = await Promise.all([optional(listMemberships()), unitNames()]);
  return { institutionId: await requireInstitution(), members: new Map((members ?? []).map((item) => [item.id, item])), names };
};

export const listProfileChanges = async (): Promise<ProfileChangeView[]> => {
  const [records, context] = await Promise.all([readList<BackendChange>(API.profileChanges), changeContext()]);
  records.forEach(remember);
  return records
    .map((record) => toChange(record, context.institutionId, context.members, context.names))
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
};

export const getProfileChange = async (id: string): Promise<ProfileChangeView> => {
  const [record, context] = await Promise.all([read<BackendChange>(API.profileChange(id)), changeContext()]);
  return toChange(remember(record), context.institutionId, context.members, context.names);
};

export const decideProfileChange = async (id: string, approve: boolean, note: string): Promise<ProfileChangeRequest> => {
  const revision = revisionOf(id);
  await write(API.profileChangeAction(id, approve ? 'approve' : 'reject'), { expectedRevision: revision, reason: oneLine(note) }, revision);
  return getProfileChange(id);
};

// ---------------------------------------------------------------- dashboard

export const getInstitutionDashboard = async (institutionName: string): Promise<InstitutionDashboard> => {
  const [members, changes, programmes] = await Promise.all([optional(listMemberships()), optional(listProfileChanges()), optional(listProgrammes())]);
  return {
    institutionName,
    pendingInvites: (members ?? []).filter((item) => item.state === 'invited').length,
    invitesExpiringSoon: 0,
    pendingProfileChanges: (changes ?? []).filter((item) => item.status === 'pending').length,
    pendingAccess: 0,
    configGaps: (programmes ?? []).filter((item) => item.active && item.minimumSupervisors === 0).length,
    recentSensitive: 0,
  };
};

export const getAcademicOverview = async () => {
  const [schools, departments, programmes, years] = await Promise.all([listSchools(), listDepartments(), listProgrammes(), listAcademicYears()]);
  return {
    schools: { total: schools.length, active: schools.filter((item) => item.active).length },
    departments: { total: departments.length, schools: schools.length },
    programmes: { total: programmes.length, active: programmes.filter((item) => item.active).length, levels: new Set(programmes.map((item) => item.level)).size },
    years: { total: years.length, current: years.find((year) => year.status === 'current')?.name ?? '—' },
  };
};
