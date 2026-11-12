/**
 * Central endpoint map. Paths are relative to APP_CONFIG.apiBaseUrl.
 * Placeholders only — confirm against the backend contract before use.
 */
export const ENDPOINTS = {
  platform: {
    auth: {
      signIn: '/auth/sign-in',
      signOut: '/auth/sign-out',
      session: '/auth/session',
    },
    account: {
      me: '/account/me',
    },
    notifications: {
      list: '/notifications',
      markRead: (id: string) => `/notifications/${encodeURIComponent(id)}/read`,
    },
    institutions: {
      list: '/institutions',
      detail: (id: string) => `/institutions/${encodeURIComponent(id)}`,
    },
  },
  lifecycle: {
    students: {
      list: '/students',
      detail: (id: string) => `/students/${encodeURIComponent(id)}`,
    },
    cases: {
      list: '/research-cases',
      detail: (id: string) => `/research-cases/${encodeURIComponent(id)}`,
    },
  },
  examination: {
    reviews: { list: '/reviews' },
    externalAssignments: { list: '/external-assignments' },
    defenses: {
      list: '/defenses',
      detail: (id: string) => `/defenses/${encodeURIComponent(id)}`,
    },
    repository: { list: '/repository' },
  },
} as const;
