/*
 * Which backend roles work on each Graduate School page.
 *
 * Every institution officer role opens the Graduate School workspace; this
 * table decides which pages each person sees there. It follows the role
 * descriptions in the Gale OpenAPI spec (docs/api/openapi.json). The backend
 * still authorises every request: this only keeps each menu to the work the
 * person can actually do.
 *
 * Interim: switch to capability codes once the backend publishes the full list.
 */

const ADMIN = 'graduate_school_admin';
const STAFF = 'graduate_school_staff';
const MANAGEMENT = 'graduate_school_management';

export const GS_ACCESS = {
  /** GET /students: Graduate School readers; holds and graduation work per enrolment. */
  students: [ADMIN, STAFF, MANAGEMENT, 'academic_coordinator', 'hold_manager', 'graduation_officer'],
  /** GET /research-cases: scoped Graduate School readers, title finalizers and final approvers. */
  researchCases: [ADMIN, STAFF, MANAGEMENT, 'academic_coordinator', 'title_amendment_finalizer', 'academic_final_approver'],
  /**
   * GET /academics: Graduate School Administrator grant or directory-reader delegation.
   * Staff open the page too: they may invite academics in their scope (academic.internal_invite).
   */
  supervisors: [ADMIN, STAFF, MANAGEMENT, 'academic_coordinator', 'academic_directory_reader'],
  /** GET /graduate-school/submission-validation: staff and the queue-reader grant. */
  submissionValidation: [ADMIN, STAFF, 'submission_validation_queue_reader'],
  /** External dispatch, invitations, reports and reminders: scoped Graduate School Staff. */
  externalExamination: [ADMIN, STAFF],
  /** GET /correction-cycles and cycle actions: scoped Graduate School Staff. */
  corrections: [ADMIN, STAFF],
  /** GET /defense/eligibility and sessions: defence office (defense.clear / defense.schedule). */
  defenses: [ADMIN, STAFF, MANAGEMENT],
  /**
   * POST /research-cases/{id}/academic-final-approval (action=approve): scoped Graduate School
   * Staff or an Administrator since the December 2026 update. The old role is kept for existing grants.
   */
  finalApproval: [ADMIN, STAFF, 'academic_final_approver'],
  /**
   * GET /graduation/queue, holds and records. Staff or an Administrator prepares and holds,
   * only an Administrator confirms. The old roles are kept for existing grants.
   */
  graduation: [ADMIN, STAFF, 'graduation_officer', 'hold_manager'],
  /** GET /repository/processing-queue and record processing. */
  repository: ['repository_officer'],
  /** GET /reports/operational and /reports/management; POST /exports needs report_exporter. */
  reports: [ADMIN, MANAGEMENT, 'academic_coordinator', 'report_exporter'],
} as const satisfies Record<string, readonly string[]>;
