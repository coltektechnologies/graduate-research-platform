/**
 * Central route path definitions. Never hard-code a URL in a component —
 * import from here so renames happen in one place.
 */
export const PATHS = {
  platform: {
    home: '/',
    designSystem: '/design-system',
    dashboard: '/dashboard',
    notifications: '/notifications',
    support: '/support',
    helpSupport: '/help',
    settings: '/settings',
    profile: '/account/profile',
    administration: '/admin',
    users: '/admin/users',
    academicSetup: '/admin/academic-setup',
    workflow: '/admin/workflows',
    audit: '/admin/audit',
    platform: '/platform/staff',
    institutions: '/platform/institutions',
    health: '/platform/health',
  },
  lifecycle: {
    researchCases: '/cases',
    students: '/students',
    supervisors: '/supervisors',
  },
  examination: {
    reviews: '/reviews',
    externalAssignments: '/external-assignments',
    defenses: '/defenses',
    repository: '/repository',
  },
  notFound: '*',
} as const;

/** Replace `:param` segments — buildPath('/cases/:id', { id: '42' }) → '/cases/42'. */
export const buildPath = (pattern: string, params: Record<string, string | number> = {}): string =>
  pattern.replace(/:([A-Za-z0-9_]+)/g, (_, key: string) => {
    const value = params[key];
    if (value === undefined) throw new Error(`Missing route param "${key}" for "${pattern}".`);
    return encodeURIComponent(String(value));
  });
