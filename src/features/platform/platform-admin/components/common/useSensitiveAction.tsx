/**
 * Runs a sensitive action. The backend asks for a fresh authenticator sign-in itself
 * (RECENT_VERIFICATION_REQUIRED), so nothing is asked here; `dialog` stays for the callers' layout.
 */
export function useSensitiveAction() {
  return { run: (action: () => void) => action(), dialog: null };
}
