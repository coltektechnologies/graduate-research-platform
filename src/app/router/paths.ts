/**
 * Every URL in the project. Import from here instead of typing a path.
 * The public website lives at the root; the signed-in app lives under /app.
 */
const APP = '/app';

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
  platform: {
    home: '/',
    designSystem: '/design-system',
    dashboard: `${APP}/dashboard`,
    notifications: `${APP}/notifications`,
    support: `${APP}/support`,
    helpSupport: `${APP}/help`,
    settings: `${APP}/settings`,
    profile: `${APP}/account/profile`,
    administration: `${APP}/admin`,
    users: `${APP}/admin/users`,
    academicSetup: `${APP}/admin/academic-setup`,
    workflow: `${APP}/admin/workflows`,
    audit: `${APP}/admin/audit`,
    platform: `${APP}/platform/staff`,
    institutions: `${APP}/platform/institutions`,
    health: `${APP}/platform/health`,
    graduation: `${APP}/admin/graduation`,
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
    defenseCreate: `${APP}/defenses/create`,
    defenseSession: `${APP}/defenses/:sessionId`,
    defenseSessionActions: `${APP}/defenses/:sessionId/actions`,
    defenseOutcome: `${APP}/defenses/:sessionId/:studentId/outcome`,
    defenseReschedule: `${APP}/defenses/:sessionId/:studentId/reschedule`,
    defenseRedefense: `${APP}/defenses/:sessionId/:studentId/re-defense`,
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
