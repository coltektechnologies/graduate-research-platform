/**
 * Central endpoint map. Paths are relative to APP_CONFIG.apiBaseUrl.
 * Placeholders only confirm against the backend contract before use.
 */
export const ENDPOINTS = {
  platform: {
    auth: {
      signIn: '/auth/login',
      signOut: '/auth/logout',
      session: '/auth/session',
    },
    account: {
      me: '/me',
      contexts: '/me/contexts',
      selectContext: '/me/context',
    },
    notifications: {
      list: '/notifications',
      detail: (id: string) => `/notifications/${encodeURIComponent(id)}`,
      markRead: (id: string) => `/notifications/${encodeURIComponent(id)}/read`,
      markReadBulk: '/notifications/read-bulk',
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
