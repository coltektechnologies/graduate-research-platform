/**
 * Every URL in the project. Import from here instead of typing a path.
 * The public website lives at the root; the signed-in app lives under /app.
 * Paths with `:param` parts are filled in with buildPath().
 */
import { ACADEMIC_PATHS } from './paths/academic';
import { APP } from './paths/base';
import { EXAMINER_PATHS } from './paths/examiner';
import { GRADUATE_SCHOOL_PATHS } from './paths/graduateSchool';
import { STUDENT_PATHS } from './paths/student';

const PLATFORM_ADMIN = `${APP}/platform`;
const INSTITUTION_ADMIN = `${APP}/admin`;
const PLATFORM_SUPPORT = `${APP}/platform-support`;
const OPERATIONS = `${APP}/operations`;
const ACCOUNT = `${APP}/account`;

export const PATHS = {
  website: {
    home: '/',
    product: '/product',
    howItWorks: '/how-it-works',
    universities: '/universities',
    repository: '/repository',
    security: '/security',
    about: '/about',
    contact: '/about#contact',
  },
  auth: {
    signIn: '/sign-in',
    forgotPassword: '/forgot-password',
    resetLinkSent: '/forgot-password/sent',
    createPassword: '/reset-password',
    invitation: '/invitation',
    /** The address the backend puts in invitation emails: /accept-invitation#token=… */
    acceptInvitation: '/accept-invitation',
    invitationExpired: '/invitation/expired',
    /** Link in the external examiner's invitation email. */
    examinerInvitation: '/examiner-invitation',
    accessUnavailable: '/access-unavailable',
    platformSignIn: '/platform/sign-in',
    platformMfaSetup: '/platform/mfa-setup',
    platformMfaVerify: '/platform/verify',
  },
  account: {
    profile: `${ACCOUNT}/profile`,
    security: `${ACCOUNT}/security`,
    appearance: `${ACCOUNT}/appearance`,
    academicContext: `${ACCOUNT}/academic-context`,
    officialChange: `${ACCOUNT}/profile/change-request`,
    signOut: `${ACCOUNT}/sign-out`,
  },
  platform: {
    home: '/',
    /** Signed-in entry point; redirects to the role's dashboard. */
    app: APP,
    designSystem: '/design-system',
    dashboard: `${APP}/dashboard`,
    notifications: `${APP}/notifications`,
    support: `${APP}/support`,
    helpSupport: `${APP}/help`,
    graduation: `${APP}/admin/graduation`,
    settings: `${ACCOUNT}/security`,
    profile: `${ACCOUNT}/profile`,
    administration: INSTITUTION_ADMIN,
    users: `${INSTITUTION_ADMIN}/users`,
    academicSetup: `${INSTITUTION_ADMIN}/academic-setup`,
    workflow: `${INSTITUTION_ADMIN}/workflows`,
    audit: `${INSTITUTION_ADMIN}/audit`,
    platform: `${PLATFORM_ADMIN}/staff`,
    institutions: `${PLATFORM_ADMIN}/institutions`,
    health: `${PLATFORM_ADMIN}/health`,
  },
  help: {
    home: `${APP}/help`,
    newRequest: `${APP}/help/new`,
    requests: `${APP}/help/requests`,
    requestDetail: `${APP}/help/requests/:requestId`,
  },
  platformAdmin: {
    dashboard: PLATFORM_ADMIN,
    institutions: `${PLATFORM_ADMIN}/institutions`,
    createInstitution: `${PLATFORM_ADMIN}/institutions/new`,
    pilots: `${PLATFORM_ADMIN}/institutions/pilots`,
    institution: `${PLATFORM_ADMIN}/institutions/:institutionId`,
    onboarding: `${PLATFORM_ADMIN}/institutions/:institutionId/onboarding`,
    initialAdmin: `${PLATFORM_ADMIN}/institutions/:institutionId/initial-admin`,
    pilot: `${PLATFORM_ADMIN}/institutions/:institutionId/pilot`,
    convertPilot: `${PLATFORM_ADMIN}/institutions/:institutionId/pilot/convert`,
    pilotDecision: `${PLATFORM_ADMIN}/institutions/:institutionId/pilot/decision`,
    suspension: `${PLATFORM_ADMIN}/institutions/:institutionId/suspension`,
    closure: `${PLATFORM_ADMIN}/institutions/:institutionId/closure`,
    lifecycleHistory: `${PLATFORM_ADMIN}/institutions/:institutionId/history`,
    support: `${PLATFORM_ADMIN}/support`,
    supportTicket: `${PLATFORM_ADMIN}/support/tickets/:ticketId`,
    supportAccess: `${PLATFORM_ADMIN}/support/access`,
    staff: `${PLATFORM_ADMIN}/staff`,
    inviteStaff: `${PLATFORM_ADMIN}/staff/invite`,
    staffMember: `${PLATFORM_ADMIN}/staff/:staffId`,
    staffRole: `${PLATFORM_ADMIN}/staff/:staffId/role`,
    staffSuspension: `${PLATFORM_ADMIN}/staff/:staffId/suspension`,
    staffMfa: `${PLATFORM_ADMIN}/staff/:staffId/mfa`,
    health: `${PLATFORM_ADMIN}/health`,
    incident: `${PLATFORM_ADMIN}/health/incidents/:incidentId`,
    audit: `${PLATFORM_ADMIN}/audit`,
    auditEvent: `${PLATFORM_ADMIN}/audit/:eventId`,
    settings: `${PLATFORM_ADMIN}/settings`,
    securityDefaults: `${PLATFORM_ADMIN}/settings/security`,
  },
  institutionAdmin: {
    dashboard: INSTITUTION_ADMIN,
    users: `${INSTITUTION_ADMIN}/users`,
    inviteUser: `${INSTITUTION_ADMIN}/users/invite`,
    membership: `${INSTITUTION_ADMIN}/users/:membershipId`,
    membershipRoles: `${INSTITUTION_ADMIN}/users/:membershipId/roles`,
    membershipSuspension: `${INSTITUTION_ADMIN}/users/:membershipId/suspension`,
    membershipDeactivation: `${INSTITUTION_ADMIN}/users/:membershipId/deactivate`,
    profileChanges: `${INSTITUTION_ADMIN}/profile-changes`,
    profileChange: `${INSTITUTION_ADMIN}/profile-changes/:requestId`,
    academicSetup: `${INSTITUTION_ADMIN}/academic-setup`,
    schools: `${INSTITUTION_ADMIN}/academic-setup/schools`,
    departments: `${INSTITUTION_ADMIN}/academic-setup/departments`,
    programmes: `${INSTITUTION_ADMIN}/academic-setup/programmes`,
    programme: `${INSTITUTION_ADMIN}/academic-setup/programmes/:programmeId`,
    academicYears: `${INSTITUTION_ADMIN}/academic-setup/academic-years`,
    workflows: `${INSTITUTION_ADMIN}/workflows`,
    terminology: `${INSTITUTION_ADMIN}/workflows/terminology`,
    supervisionRule: `${INSTITUTION_ADMIN}/workflows/supervision`,
    deadlines: `${INSTITUTION_ADMIN}/workflows/deadlines`,
    correctionRouting: `${INSTITUTION_ADMIN}/workflows/correction-routing`,
    defenseOutcomes: `${INSTITUTION_ADMIN}/workflows/defense-outcomes`,
    repositoryDefaults: `${INSTITUTION_ADMIN}/workflows/repository-defaults`,
    branding: `${INSTITUTION_ADMIN}/workflows/branding`,
    reminders: `${INSTITUTION_ADMIN}/workflows/reminders`,
    reports: `${INSTITUTION_ADMIN}/reports`,
    exports: `${INSTITUTION_ADMIN}/exports`,
    support: `${INSTITUTION_ADMIN}/support`,
    supportTicket: `${INSTITUTION_ADMIN}/support/tickets/:ticketId`,
    supportAccess: `${INSTITUTION_ADMIN}/support/access`,
    supportAccessRequest: `${INSTITUTION_ADMIN}/support/access/:requestId`,
    supportSession: `${INSTITUTION_ADMIN}/support/access/:requestId/session`,
    audit: `${INSTITUTION_ADMIN}/audit`,
    auditEvent: `${INSTITUTION_ADMIN}/audit/:eventId`,
  },
  platformSupport: {
    dashboard: PLATFORM_SUPPORT,
    queue: `${PLATFORM_SUPPORT}/queue`,
    ticket: `${PLATFORM_SUPPORT}/queue/:ticketId`,
    requestAccess: `${PLATFORM_SUPPORT}/queue/:ticketId/request-access`,
    accessStatus: `${PLATFORM_SUPPORT}/access/:requestId`,
    session: `${PLATFORM_SUPPORT}/access/:requestId/session`,
    health: `${PLATFORM_SUPPORT}/health`,
    incident: `${PLATFORM_SUPPORT}/health/incidents/:incidentId`,
    audit: `${PLATFORM_SUPPORT}/audit`,
    auditEvent: `${PLATFORM_SUPPORT}/audit/:eventId`,
  },
  operations: {
    dashboard: OPERATIONS,
    institutions: `${OPERATIONS}/institutions`,
    institution: `${OPERATIONS}/institutions/:institutionId`,
    health: `${OPERATIONS}/health`,
    incident: `${OPERATIONS}/health/incidents/:incidentId`,
    audit: `${OPERATIONS}/audit`,
    auditEvent: `${OPERATIONS}/audit/:eventId`,
    help: `${OPERATIONS}/help`,
  },
  lifecycle: {
    researchCases: `${APP}/cases`,
    researchCase: `${APP}/cases/:caseId`,
    activateResearchCase: `${APP}/cases/activate`,
    assignSupervisors: `${APP}/cases/:caseId/supervisors/assign`,
    reassignSupervisor: `${APP}/cases/:caseId/supervisors/:supervisorId/reassign`,
    correctionCycle: `${APP}/cases/:caseId/corrections/:cycleId`,
    correctionClearance: `${APP}/cases/:caseId/corrections/clearance`,
    finalApproval: `${APP}/cases/:caseId/approval`,
    students: `${APP}/students`,
    studentProfile: `${APP}/students/:studentId`,
    newEnrolment: `${APP}/students/enrolments/new`,
    studentEnrolment: `${APP}/students/:studentId/enrolments/new`,
    supervisors: `${APP}/supervisors`,
    supervisorProfile: `${APP}/supervisors/:supervisorId`,
  },
  /* Workspace addresses live in ./paths, one file per workspace. */
  student: STUDENT_PATHS,
  academic: ACADEMIC_PATHS,
  examiner: EXAMINER_PATHS,
  graduateSchool: GRADUATE_SCHOOL_PATHS,
  examination: {
    reviews: `${APP}/reviews`,
    submissionValidation: `${APP}/reviews/validation`,
    submissionValidationDetail: `${APP}/reviews/validation/:caseId`,
    externalAssignments: `${APP}/external-assignments`,
    externalAssignmentDetail: `${APP}/external-assignments/:caseId`,
    assignExternalExaminer: `${APP}/external-assignments/:caseId/assign`,
    externalIdentity: `${APP}/external-assignments/resolve`,
    externalInvitations: `${APP}/external-assignments/invitations`,
    externalInvitationRecovery: `${APP}/external-assignments/invitations/:invitationId/recover`,
    externalReport: `${APP}/external-assignments/:caseId/report`,
    defenses: `${APP}/defenses`,
    repository: `${APP}/repository`,
    repositoryProcess: `${APP}/repository/:caseId/process`,
  },
  notFound: '*',
} as const;

/** Fill in `:param` parts of a path: buildPath('/cases/:id', { id: 42 }) → '/cases/42'. */
export const buildPath = (pattern: string, params: Record<string, string | number> = {}): string =>
  pattern.replace(/:([A-Za-z0-9_]+)/g, (_, key: string) => {
    const value = params[key];
    if (value === undefined) throw new Error(`Missing route param "${key}" for "${pattern}".`);
    return encodeURIComponent(String(value));
  });
