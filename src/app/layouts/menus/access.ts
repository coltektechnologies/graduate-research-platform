/*
 * Backend role keys that use each Graduate School area. The Graduate School
 * workspace is shared by every institution officer role, so the menu shows
 * each person only the areas their roles work in. The backend still checks
 * every request; this only keeps menus relevant.
 *
 * Interim: the backend has not yet published its full capability list, so
 * items are matched on role keys. Switch to capabilities once it is shared.
 */

const CORE = ['graduate_school_admin', 'graduate_school_staff', 'graduate_school_management'] as const;

export const GS_ACCESS = {
  students: [...CORE, 'academic_coordinator', 'hold_manager', 'graduation_officer'],
  researchCases: [...CORE, 'academic_coordinator', 'academic_final_approver', 'title_amendment_finalizer'],
  supervisors: ['graduate_school_admin', 'graduate_school_management', 'academic_coordinator', 'academic_directory_reader'],
  defenses: [...CORE, 'academic_coordinator'],
  repository: ['repository_officer', 'graduate_school_admin', 'graduate_school_management'],
  administration: [
    ...CORE,
    'academic_final_approver',
    'graduation_officer',
    'hold_manager',
    'report_exporter',
    'submission_validation_queue_reader',
    'title_amendment_finalizer',
  ],
} as const satisfies Record<string, readonly string[]>;
