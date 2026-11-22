/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_TIMEOUT_MS?: string;
  readonly VITE_SUPPORT_EMAIL?: string;
  readonly VITE_ENABLE_MOCKS?: string;
  /** Mock mode only: ROLE=email pairs that give sample accounts real addresses. */
  readonly VITE_TEST_ACCOUNTS?: string;
  /** Optional comma-separated domains for platform staff emails. Empty allows any provider. */
  readonly VITE_PLATFORM_STAFF_EMAIL_DOMAINS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
