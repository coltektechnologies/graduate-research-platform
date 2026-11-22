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
  },
  lifecycle: {
    researchCases: `${APP}/cases`,
    students: `${APP}/students`,
    studentProfile: `${APP}/students/:studentId`,
    newEnrolment: `${APP}/students/enrolments/new`,
    studentEnrolment: `${APP}/students/:studentId/enrolments/new`,
    supervisors: `${APP}/supervisors`,
  },
  examination: {
    reviews: `${APP}/reviews`,
    externalAssignments: `${APP}/external-assignments`,
    defenses: `${APP}/defenses`,
    repository: `${APP}/repository`,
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
