import type { ActivityEntry } from './operations';

/** A role an institution can assign to its members. */
export interface TenantRole {
  id: string;
  label: string;
  /** Where the role applies, e.g. "Institution" or "Department". */
  scopeLabel: string;
  group: 'administration' | 'academic';
  /** The backend grants it only for one department or programme, so a unit must be chosen. */
  needsUnit?: boolean;
}

export type MembershipState = 'active' | 'invited' | 'suspended' | 'deactivated';

export interface Membership {
  id: string;
  institutionId: string;
  name: string;
  email: string;
  roleIds: string[];
  /** Unit the person belongs to, e.g. "Graduate School". */
  unit: string;
  /** Where their roles apply, e.g. "Graduate School · institution-wide". */
  scope: string;
  state: MembershipState;
  memberSince: string;
  rolesGrantedAt: string;
  invitationExpiresAt: string | null;
  welcomeNote: string | null;
  suspension: { at: string; reason: string; by: string } | null;
  deactivation: { at: string; reason: string; by: string } | null;
  history: ActivityEntry[];
  version: number;
}

export interface School {
  id: string;
  name: string;
  code: string;
  active: boolean;
}

export interface Department {
  id: string;
  schoolId: string;
  name: string;
  code: string;
  active: boolean;
}

export type QualificationLevel = 'MSc' | 'MA' | 'MPhil' | 'PhD';

export interface Programme {
  id: string;
  departmentId: string;
  name: string;
  code: string;
  level: QualificationLevel;
  active: boolean;
  minimumSupervisors: number;
  /** External examiners this programme needs; null inherits the qualification or institution default. */
  examinerCount?: number | null;
  supervisorCategories: ('primary' | 'co')[];
  internalReviewRequirement: 'all_reviewers' | 'majority' | 'single';
  correctionReviewDays: number;
  version: number;
}

export interface AcademicTerm {
  name: string;
  start: string;
  end: string;
}

export interface AcademicYear {
  id: string;
  name: string;
  start: string;
  end: string;
  status: 'current' | 'closed' | 'upcoming';
  terms: AcademicTerm[];
}

export type CorrectionRoute = 'no_correction' | 'internal_verification' | 'external_rereview' | 'external_rereview_required';

export interface DefenseOutcome {
  id: string;
  label: string;
  category: 'completed' | 'corrections' | 'redefense' | 'failed';
  meaning: string;
}

/** Institution defense rules the backend stores beside the outcome labels. */
export interface DefenseRules {
  panelRequired: boolean;
  minimumPanelMembers: number;
  minimumPresentMembers: number;
  officialReportRequired: boolean;
  reDefenseAllowed: boolean;
  /** Most attempts allowed, counting the first; null means no limit. */
  reDefenseMaximumAttempts: number | null;
  reDefenseClearanceRequired: boolean;
}

export type RepositoryVisibility = 'public' | 'institution' | 'restricted' | 'embargoed';

export interface TenantPolicy {
  id: string;
  terminology: {
    externalExaminer: string;
    school: string;
    department: string;
    programme: string;
    researchCase: string;
    defense: string;
  };
  deadlines: {
    internalReviewDays: number;
    externalInvitationDays: number;
    externalReportDays: number;
    correctionVerificationDays: number;
    reminderDays: number[];
    overdueEveryDays: number;
  };
  correctionRouting: {
    approved: CorrectionRoute;
    minor: CorrectionRoute;
    major: CorrectionRoute;
    reexamination: CorrectionRoute;
  };
  defenseOutcomes: {
    outcomes: DefenseOutcome[];
    /** Null until the institution sets its defense rules; defense actions stay blocked until then. */
    rules: DefenseRules | null;
  };
  repository: {
    defaultVisibility: RepositoryVisibility;
    enabled: Record<RepositoryVisibility, boolean>;
    embargoDefaultMonths: number;
  };
  branding: {
    displayName: string;
    shortName: string;
    logoInitials: string;
    /** Uploaded logo preview. Initials are shown when empty. */
    logoUrl: string | null;
    graduateSchoolEmail: string;
    supportEmail: string;
    phone: string;
    address: string;
  };
  version: number;
}
