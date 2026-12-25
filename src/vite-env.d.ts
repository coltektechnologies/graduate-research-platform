/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_TIMEOUT_MS?: string;
  readonly VITE_SUPPORT_EMAIL?: string;
  /** Dev server only: backend origin that /api is proxied to. */
  readonly VITE_API_PROXY_TARGET?: string;
  /** Optional comma-separated domains for platform staff emails. Empty allows any provider. */
  readonly VITE_PLATFORM_STAFF_EMAIL_DOMAINS?: string;
  /** Web3Forms access key: website enquiries are emailed to the inbox it belongs to. */
  readonly VITE_WEB3FORMS_ACCESS_KEY?: string;
  /** Address of the Gale Assistant chat script. Empty hides the chat button. */
  readonly VITE_CHAT_WIDGET_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
