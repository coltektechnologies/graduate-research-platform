import type { AcademicYear, Department, Membership, Programme, School, TenantPolicy, TenantRole } from '@/shared/types/platform';
import { dataChanges } from '../db/emitter';
import { createTable } from '../db/table';

/** Roles the sample institution can assign. */
export const TENANT_ROLES: TenantRole[] = [
  { id: 'r_gs_admin', label: 'Graduate School Administrator', scopeLabel: 'Institution', group: 'administration' },
  { id: 'r_inst_admin', label: 'Institution Admin', scopeLabel: 'Institution', group: 'administration' },
  { id: 'r_records', label: 'Repository / Records Officer', scopeLabel: 'Repository', group: 'administration' },
  { id: 'r_gs_mgmt', label: 'Graduate School Management', scopeLabel: 'Graduate School', group: 'administration' },
  { id: 'r_gs_staff', label: 'Graduate School Staff', scopeLabel: 'Graduate School', group: 'administration' },
  { id: 'r_supervisor', label: 'Internal Supervisor', scopeLabel: 'Department', group: 'academic' },
  { id: 'r_hod', label: 'Head of Department', scopeLabel: 'Department', group: 'academic' },
  { id: 'r_examiner', label: 'External Examiner', scopeLabel: 'Assigned cases', group: 'academic' },
  { id: 'r_student', label: 'Student', scopeLabel: 'Programme', group: 'academic' },
];

type MemberSeed = Omit<Membership, 'institutionId' | 'invitationExpiresAt' | 'welcomeNote' | 'suspension' | 'deactivation' | 'history' | 'version' | 'rolesGrantedAt'> &
  Partial<Pick<Membership, 'invitationExpiresAt' | 'welcomeNote' | 'suspension' | 'deactivation' | 'history' | 'rolesGrantedAt'>>;

const member = (seed: MemberSeed): Membership => ({
  institutionId: 'inst_uenr',
  invitationExpiresAt: null,
  welcomeNote: null,
  suspension: null,
  deactivation: null,
  history: [],
  rolesGrantedAt: seed.memberSince,
  version: 1,
  ...seed,
});

const MEMBERS: Membership[] = [
  member({ id: 'mem_ama', name: 'Dr. Ama Mensah', email: 'ama.mensah@uenr.edu.gh', roleIds: ['r_supervisor'], unit: 'School of Sciences', scope: 'Computer Science & Informatics', state: 'active', memberSince: '2025-08-14T09:00:00Z' }),
  member({
    id: 'mem_esi',
    name: 'Esi Kwarteng',
    email: 'esi.kwarteng@uenr.edu.gh',
    roleIds: ['r_gs_admin'],
    unit: 'Graduate School',
    scope: 'Graduate School · institution-wide',
    state: 'active',
    memberSince: '2025-08-14T09:00:00Z',
    rolesGrantedAt: '2025-08-14T09:00:00Z',
    history: [
      { id: 'mh_esi_1', at: '2026-11-09T10:00:00Z', text: 'Approved profile change request PCR-0180' },
      { id: 'mh_esi_2', at: '2026-11-04T10:00:00Z', text: 'Changed support scope permission' },
      { id: 'mh_esi_3', at: '2026-10-22T10:00:00Z', text: 'Signed in after MFA reset' },
    ],
  }),
  member({
    id: 'mem_kojo',
    name: 'Kojo Asare',
    email: 'kojo.asare@uenr.edu.gh',
    roleIds: ['r_records'],
    unit: 'Repository',
    scope: 'Repository',
    state: 'suspended',
    memberSince: '2025-08-14T09:00:00Z',
    suspension: { at: '2026-11-03T09:00:00Z', reason: 'Temporary leave', by: 'Institution Admin' },
    history: [{ id: 'mh_kojo_1', at: '2026-11-03T09:00:00Z', text: 'Suspended · temporary leave' }],
  }),
  member({ id: 'mem_nana_bediako', name: 'Nana Bediako', email: 'nana.bediako@uenr.edu.gh', roleIds: ['r_gs_staff'], unit: 'Graduate School', scope: 'Graduate School', state: 'invited', memberSince: '2026-11-08T09:00:00Z', invitationExpiresAt: '2026-11-12T09:00:00Z' }),
  member({ id: 'mem_samuel', name: 'Dr. Samuel Owusu', email: 'samuel.owusu@uenr.edu.gh', roleIds: ['r_supervisor'], unit: 'School of Sciences', scope: 'Computer Science & Informatics', state: 'invited', memberSince: '2026-11-07T09:00:00Z', invitationExpiresAt: '2026-11-14T09:00:00Z' }),
  member({ id: 'mem_abena', name: 'Dr. Abena Owusu', email: 'abena.owusu@uenr.edu.gh', roleIds: ['r_supervisor'], unit: 'School of Engineering', scope: 'Electrical Engineering', state: 'invited', memberSince: '2026-11-06T09:00:00Z', invitationExpiresAt: '2026-11-11T09:00:00Z' }),
  member({ id: 'mem_nana_boamah', name: 'Nana Boamah', email: 'nana.boamah@uenr.edu.gh', roleIds: ['r_gs_staff'], unit: 'Graduate School', scope: 'Graduate School', state: 'active', memberSince: '2024-01-12T09:00:00Z' }),
  member({ id: 'mem_kwabena', name: 'Prof. Kwabena Asante', email: 'kwabena.asante@uenr.edu.gh', roleIds: ['r_hod', 'r_supervisor'], unit: 'School of Sciences', scope: 'Computer Science & Informatics', state: 'active', memberSince: '2024-09-02T09:00:00Z' }),
  member({ id: 'mem_frederick', name: 'Frederick Owusu-Bonsu', email: 'frederick@uenr.edu.gh', roleIds: ['r_student'], unit: 'School of Sciences', scope: 'MPhil Computer Science', state: 'active', memberSince: '2025-09-01T09:00:00Z' }),
  member({ id: 'mem_mavis', name: 'Mavis Fori', email: 'mavis.fori@uenr.edu.gh', roleIds: ['r_gs_staff'], unit: 'Graduate School', scope: 'Graduate School', state: 'active', memberSince: '2025-02-03T09:00:00Z' }),
  member({ id: 'mem_adwoa', name: 'Adwoa Boateng', email: 'adwoa.boateng@uenr.edu.gh', roleIds: ['r_inst_admin'], unit: 'Graduate School', scope: 'Institution-wide', state: 'active', memberSince: '2026-10-28T09:00:00Z' }),
  member({ id: 'mem_yaw', name: 'Dr. Yaw Darko', email: 'yaw.darko@gmail.com', roleIds: ['r_examiner'], unit: 'External', scope: 'Assigned cases only', state: 'active', memberSince: '2026-03-10T09:00:00Z' }),
];

/** Members of the sample institution. */
export const membershipsTable = createTable<Membership>('Membership', MEMBERS);

const SCHOOLS: School[] = [
  { id: 'sch_sos', name: 'School of Sciences', code: 'SOS', active: true },
  { id: 'sch_soe', name: 'School of Engineering', code: 'SOE', active: true },
  { id: 'sch_sgs', name: 'School of Graduate Studies', code: 'SGS', active: true },
  { id: 'sch_fas', name: 'Faculty of Applied Sciences', code: 'FAS', active: false },
];

const DEPARTMENTS: Department[] = [
  { id: 'dep_csi', schoolId: 'sch_sos', name: 'Computer Science & Informatics', code: 'CSI', active: true },
  { id: 'dep_math', schoolId: 'sch_sos', name: 'Mathematics', code: 'MATH', active: true },
  { id: 'dep_env', schoolId: 'sch_sos', name: 'Environmental Science', code: 'ENV', active: true },
  { id: 'dep_da', schoolId: 'sch_sos', name: 'Data Analytics', code: 'DA', active: false },
  { id: 'dep_ee', schoolId: 'sch_soe', name: 'Electrical Engineering', code: 'EE', active: true },
  { id: 'dep_ree', schoolId: 'sch_soe', name: 'Renewable Energy Engineering', code: 'REE', active: true },
  { id: 'dep_me', schoolId: 'sch_soe', name: 'Mechanical Engineering', code: 'ME', active: true },
  { id: 'dep_grm', schoolId: 'sch_sgs', name: 'Graduate Research Methods', code: 'GRM', active: true },
];

type ProgrammeSeed = Omit<Programme, 'version' | 'supervisorCategories' | 'internalReviewRequirement' | 'correctionReviewDays'> &
  Partial<Pick<Programme, 'supervisorCategories' | 'internalReviewRequirement' | 'correctionReviewDays'>>;

const programme = (seed: ProgrammeSeed): Programme => ({
  supervisorCategories: ['primary', 'co'],
  internalReviewRequirement: 'all_reviewers',
  correctionReviewDays: 14,
  version: 1,
  ...seed,
});

const PROGRAMMES: Programme[] = [
  programme({ id: 'prg_mpcs', departmentId: 'dep_csi', name: 'MPhil Computer Science', code: 'MPCS', level: 'MPhil', active: true, minimumSupervisors: 2 }),
  programme({ id: 'prg_phcs', departmentId: 'dep_csi', name: 'PhD Computer Science', code: 'PHCS', level: 'PhD', active: true, minimumSupervisors: 3 }),
  programme({ id: 'prg_mpds', departmentId: 'dep_da', name: 'MPhil Data Science', code: 'MPDS', level: 'MPhil', active: true, minimumSupervisors: 0, supervisorCategories: [] }),
  programme({ id: 'prg_msis', departmentId: 'dep_csi', name: 'MSc Information Systems', code: 'MSIS', level: 'MSc', active: false, minimumSupervisors: 1, supervisorCategories: ['primary'] }),
  programme({ id: 'prg_mpmath', departmentId: 'dep_math', name: 'MPhil Mathematics', code: 'MPMA', level: 'MPhil', active: true, minimumSupervisors: 2 }),
  programme({ id: 'prg_phree', departmentId: 'dep_ree', name: 'PhD Renewable Energy', code: 'PHRE', level: 'PhD', active: true, minimumSupervisors: 3 }),
  programme({ id: 'prg_mscenv', departmentId: 'dep_env', name: 'MSc Environmental Science', code: 'MSEN', level: 'MSc', active: true, minimumSupervisors: 1, supervisorCategories: ['primary'] }),
  programme({ id: 'prg_mpee', departmentId: 'dep_ee', name: 'MPhil Electrical Engineering', code: 'MPEE', level: 'MPhil', active: true, minimumSupervisors: 2 }),
];

const YEARS: AcademicYear[] = [
  {
    id: 'ay_2026',
    name: '2026/2027',
    start: '2026-09-01T00:00:00Z',
    end: '2027-08-31T00:00:00Z',
    status: 'current',
    terms: [
      { name: 'Semester 1', start: '2026-09-01T00:00:00Z', end: '2026-12-20T00:00:00Z' },
      { name: 'Semester 2', start: '2027-01-12T00:00:00Z', end: '2027-05-30T00:00:00Z' },
    ],
  },
  {
    id: 'ay_2025',
    name: '2025/2026',
    start: '2025-09-01T00:00:00Z',
    end: '2026-08-31T00:00:00Z',
    status: 'closed',
    terms: [
      { name: 'Semester 1', start: '2025-09-01T00:00:00Z', end: '2025-12-19T00:00:00Z' },
      { name: 'Semester 2', start: '2026-01-13T00:00:00Z', end: '2026-05-29T00:00:00Z' },
    ],
  },
  {
    id: 'ay_2024',
    name: '2024/2025',
    start: '2024-09-02T00:00:00Z',
    end: '2025-08-31T00:00:00Z',
    status: 'closed',
    terms: [
      { name: 'Semester 1', start: '2024-09-02T00:00:00Z', end: '2024-12-20T00:00:00Z' },
      { name: 'Semester 2', start: '2025-01-14T00:00:00Z', end: '2025-05-30T00:00:00Z' },
    ],
  },
  {
    id: 'ay_2023',
    name: '2023/2024',
    start: '2023-09-04T00:00:00Z',
    end: '2024-08-31T00:00:00Z',
    status: 'closed',
    terms: [
      { name: 'Semester 1', start: '2023-09-04T00:00:00Z', end: '2023-12-21T00:00:00Z' },
      { name: 'Semester 2', start: '2024-01-15T00:00:00Z', end: '2024-05-31T00:00:00Z' },
    ],
  },
];

export const schoolsTable = createTable<School>('School', SCHOOLS);
export const departmentsTable = createTable<Department>('Department', DEPARTMENTS);
export const programmesTable = createTable<Programme>('Programme', PROGRAMMES);
export const academicYearsTable = createTable<AcademicYear>('Academic year', YEARS);

const POLICY: TenantPolicy = {
  id: 'inst_uenr',
  terminology: {
    externalExaminer: 'External Examiner',
    school: 'School',
    department: 'Department',
    programme: 'Programme',
    researchCase: 'Research case',
    defense: 'Defense',
  },
  deadlines: {
    internalReviewDays: 14,
    externalInvitationDays: 7,
    externalReportDays: 30,
    correctionVerificationDays: 7,
    reminderDays: [7, 2, 0],
    overdueEveryDays: 3,
  },
  correctionRouting: {
    approved: 'no_correction',
    minor: 'internal_verification',
    major: 'external_rereview',
    reexamination: 'external_rereview_required',
  },
  defenseOutcomes: {
    outcomes: [
      { id: 'out_pass', label: 'Pass', category: 'completed', meaning: 'No mandatory post-defense correction stage.' },
      { id: 'out_minor', label: 'Pass with Minor Corrections', category: 'corrections', meaning: 'Requires post-defense correction clearance.' },
      { id: 'out_major', label: 'Pass with Major Corrections', category: 'corrections', meaning: 'Requires post-defense correction clearance.' },
      { id: 'out_redefense', label: 'Re-defense Required', category: 'redefense', meaning: 'Creates an eligibility path for a later defense attempt.' },
      { id: 'out_fail', label: 'Fail', category: 'failed', meaning: 'Ends the defense path without a further attempt.' },
    ],
    rules: {
      panelRequired: true,
      minimumPanelMembers: 3,
      minimumPresentMembers: 3,
      officialReportRequired: true,
      reDefenseAllowed: true,
      reDefenseMaximumAttempts: 2,
      reDefenseClearanceRequired: true,
    },
  },
  repository: {
    defaultVisibility: 'institution',
    enabled: { public: true, institution: true, restricted: true, embargoed: true },
    embargoDefaultMonths: 0,
  },
  branding: {
    displayName: 'University of Energy and Natural Resources',
    shortName: 'UENR',
    logoInitials: 'UENR',
    logoUrl: null,
    graduateSchoolEmail: 'graduateschool@uenr.edu.gh',
    supportEmail: 'gale-support@uenr.edu.gh',
    phone: '+233 35 209 8401',
    address: 'Sunyani, Bono Region, Ghana',
  },
  version: 18,
};

let policy = structuredClone(POLICY);

/** Workflow and policy settings for the sample institution. */
export const policyStore = {
  get: (): TenantPolicy => structuredClone(policy),
  set: (next: TenantPolicy) => {
    policy = structuredClone(next);
    dataChanges.notify();
  },
};
