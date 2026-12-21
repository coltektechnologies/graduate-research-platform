/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_TIMEOUT_MS?: string;
  readonly VITE_SUPPORT_EMAIL?: string;
  /** Set to 'false' to call the real backend instead of the mock data layer. */
  readonly VITE_ENABLE_MOCKS?: string;
  /** Dev server only: backend origin that /api is proxied to. */
  readonly VITE_API_PROXY_TARGET?: string;
  /** Mock mode only: ROLE=email pairs that give sample accounts real addresses. */
  readonly VITE_TEST_ACCOUNTS?: string;
  /** Optional comma-separated domains for platform staff emails. Empty allows any provider. */
  readonly VITE_PLATFORM_STAFF_EMAIL_DOMAINS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
