import { parseEmailDomains } from '@/shared/utils/email';

/**
 * Application-wide, non-visual configuration.
 * Product naming, storage keys and environment values live here, never inline.
 */
export const APP_CONFIG = {
  name: 'Gale Research and Thesis Tracker',
  shortName: 'GRTT',
  /** Product mark shown in the app shell and sign-in screens. */
  workspace: {
    mark: 'G',
    name: 'Gale',
  },
  /** Company that operates the platform. */
  operator: 'COLTEK',
  tagline: 'Graduate research, clearly managed.',
  description:
    'One place for graduate research and thesis lifecycles from proposal and supervision through examination, defense and the institutional repository.',
  organisation: 'Gale',
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL ?? 'support@example.edu',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  apiTimeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 15000),
  /** Website enquiry form. The key is public by design: Web3Forms only emails its owner's inbox. */
  enquiry: {
    endpoint: 'https://api.web3forms.com/submit',
    accessKey: import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? '',
  },
  /**
   * Gale Assistant chat button on the public pages. The chat API is reached through this site's
   * own /chat path (rewrites in vercel.json to the API on Render and the script on Vercel; a proxy in
   * vite.config.ts in development), so its cookie is first-party.
   */
  chat: {
    widgetUrl: import.meta.env.VITE_CHAT_WIDGET_URL ?? '',
    apiPath: '/chat',
  },
  email: {
    /** Domains allowed for platform staff invitations. Empty means any provider. */
    platformStaffDomains: parseEmailDomains(import.meta.env.VITE_PLATFORM_STAFF_EMAIL_DOMAINS),
  },
  storageKeys: {
    theme: 'rts.theme',
    authToken: 'rts.auth.token',
    /** Per-tab institution workspace sent as X-Institution-Id. */
    institutionId: 'rts.institution.id',
    /** Per-tab workspace choice (platform, examiner or institution + role). */
    workspace: 'rts.workspace',
    sidebarCollapsed: 'rts.sidebar.collapsed',
  },
} as const;

/** Layout checkpoints in px. Mirror of the CSS breakpoints. */
export const BREAKPOINTS = {
  mobile: 390,
  tablet: 768,
  laptop: 1024,
  desktop: 1440,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;
