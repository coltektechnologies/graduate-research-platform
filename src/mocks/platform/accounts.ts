import type { AcademicContext, AccountProfile, ProfileChangeRequest, SessionDevice } from '@/shared/types/platform';
import { createTable } from '../db/table';

const UENR = 'University of Energy and Natural Resources';

const SEED_PROFILES: AccountProfile[] = [
  {
    id: 'usr_student',
    personal: { displayName: 'Frederick Owusu-Bonsu', phone: '+233 24 000 0000' },
    official: {
      officialName: 'Frederick Owusu-Bonsu',
      institutionalEmail: 'frederick@uenr.edu.gh',
      programme: 'MPhil Computer Science',
      department: 'Computer Science',
      staffTitle: 'Graduate Student',
    },
    institutionName: UENR,
    accountState: 'active',
  },
  {
    id: 'usr_supervisor',
    personal: { displayName: 'Dr. Ama Mensah', phone: '+233 20 555 0142' },
    official: {
      officialName: 'Dr. Ama Mensah',
      institutionalEmail: 'ama.mensah@uenr.edu.gh',
      programme: 'Not applicable',
      department: 'Computer Science',
      staffTitle: 'Senior Lecturer',
    },
    institutionName: UENR,
    accountState: 'active',
  },
  {
    id: 'usr_institution_admin',
    personal: { displayName: 'Adwoa Boateng', phone: '+233 24 410 2280' },
    official: {
      officialName: 'Adwoa Boateng',
      institutionalEmail: 'adwoa.boateng@uenr.edu.gh',
      programme: 'Not applicable',
      department: 'Graduate School',
      staffTitle: 'Director, Graduate School Systems',
    },
    institutionName: UENR,
    accountState: 'active',
  },
];

/** Account profiles keyed by session user id. */
export const accountProfilesTable = createTable<AccountProfile>('Account profile', SEED_PROFILES);

/** Sample device details for the current session. */
export const MOCK_SESSION_DEVICE: SessionDevice = {
  device: 'Firefox on Windows',
  lastVerifiedAt: '2026-11-10T09:51:00Z',
  location: 'Accra, Ghana',
};

/** Institution roles each user can switch between. */
export const MOCK_ACADEMIC_CONTEXTS: Record<string, AcademicContext[]> = {
  usr_supervisor: [
    {
      id: 'ctx_uenr',
      institutionId: 'inst_uenr',
      institutionName: UENR,
      institutionShortName: 'UENR',
      role: 'SUPERVISOR',
      roleLabel: 'Internal Supervisor',
      scope: 'Computer Science',
      note: 'Internal Supervisor · Computer Science',
    },
    {
      id: 'ctx_ug',
      institutionId: 'inst_ug',
      institutionName: 'University of Ghana',
      institutionShortName: 'UG',
      role: 'EXAMINER',
      roleLabel: 'External Examiner',
      scope: 'School of Graduate Studies',
      note: 'External Examiner · 2 active assignments',
    },
    {
      id: 'ctx_knust',
      institutionId: 'inst_knust',
      institutionName: 'Kwame Nkrumah University of Science and Technology',
      institutionShortName: 'KNUST',
      role: 'EXAMINER',
      roleLabel: 'External Examiner',
      scope: 'College of Science',
      note: 'External Examiner · no active review',
    },
  ],
  usr_examiner: [
    {
      id: 'ctx_uenr_exam',
      institutionId: 'inst_uenr',
      institutionName: UENR,
      institutionShortName: 'UENR',
      role: 'EXAMINER',
      roleLabel: 'External Examiner',
      scope: 'Computer Science',
      note: 'External Examiner · 1 active assignment',
    },
    {
      id: 'ctx_ucc_exam',
      institutionId: 'inst_ucc',
      institutionName: 'University of Cape Coast',
      institutionShortName: 'UCC',
      role: 'EXAMINER',
      roleLabel: 'External Examiner',
      scope: 'School of Physical Sciences',
      note: 'External Examiner · no active review',
    },
  ],
};

const SEED_CHANGE_REQUESTS: ProfileChangeRequest[] = [
  {
    id: 'pcr_0182',
    reference: 'PCR-0182',
    institutionId: 'inst_uenr',
    userId: 'usr_supervisor',
    userName: 'Dr. Ama Mensah',
    userRole: 'Internal Supervisor',
    field: 'department',
    currentValue: 'Computer Science',
    requestedValue: 'Computer Science & Informatics',
    reason: 'Department renamed after the 2026/2027 academic restructuring.',
    submittedAt: '2026-11-08T10:12:00Z',
    status: 'pending',
    decisionNote: null,
    decidedBy: null,
    decidedAt: null,
    supportingNote: 'Source: academic profile, supporting note attached',
  },
  {
    id: 'pcr_0181',
    reference: 'PCR-0181',
    institutionId: 'inst_uenr',
    userId: 'usr_kojo_asare',
    userName: 'Kojo Asare',
    userRole: 'Repository / Records Officer',
    field: 'staffTitle',
    currentValue: 'Records Assistant',
    requestedValue: 'Records Officer',
    reason: 'Promotion confirmed by Human Resources on 1 Nov 2026.',
    submittedAt: '2026-11-07T14:30:00Z',
    status: 'pending',
    decisionNote: null,
    decidedBy: null,
    decidedAt: null,
    supportingNote: 'Source: HR letter reference HR/2026/118',
  },
  {
    id: 'pcr_0179',
    reference: 'PCR-0179',
    institutionId: 'inst_uenr',
    userId: 'usr_mavis_fori',
    userName: 'Mavis Fori',
    userRole: 'Graduate School Staff',
    field: 'institutionalEmail',
    currentValue: 'm.kudjo@uenr.edu.gh',
    requestedValue: 'mavis.fori@uenr.edu.gh',
    reason: 'Name change after marriage.',
    submittedAt: '2026-11-03T09:05:00Z',
    status: 'approved',
    decisionNote: 'Identity documents verified by the Graduate School.',
    decidedBy: 'Esi Kwarteng',
    decidedAt: '2026-11-04T11:40:00Z',
    supportingNote: null,
  },
];

/** Requests to change institution-managed profile details. */
export const profileChangeRequestsTable = createTable<ProfileChangeRequest>('Profile change request', SEED_CHANGE_REQUESTS);
