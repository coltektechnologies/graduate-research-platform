/**
 * Application-wide, non-visual configuration.
 * Change product naming, storage keys or environment values here — never inline.
 */
export const APP_CONFIG = {
  name: 'Gale Research and Thesis Tracker',
  shortName: 'RTS',
  /** Workspace product mark shown in the app shell (Figma: "GF GradFlow"). */
  workspace: {
    mark: 'GF',
    name: 'GradFlow',
  },
  tagline: 'Graduate research, clearly managed.',
  description:
    'One place for graduate research and thesis lifecycles — from proposal and supervision through examination, defense and the institutional repository.',
  organisation: 'Gale',
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL ?? 'support@example.edu',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',
  apiTimeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 15000),
  storageKeys: {
    theme: 'rts.theme',
    authToken: 'rts.auth.token',
    sidebarCollapsed: 'rts.sidebar.collapsed',
  },
} as const;

/** Layout checkpoints from the Responsive Coverage manifest (px). Mirror of CSS breakpoints. */
export const BREAKPOINTS = {
  mobile: 390,
  tablet: 768,
  laptop: 1024,
  desktop: 1440,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;
