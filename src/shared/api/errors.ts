import { ApiError } from './types';

/**
 * One message per backend error code (see the Gale OpenAPI spec), so the same problem reads the same everywhere.
 * For codes marked `specific`, the backend's own message names the exact rule, so it is kept when present.
 */
const SERVER_FAULT = 'Something went wrong on our side. Try again in a moment.';

/** Setup, role and invitation changes need a password sign-in from the last few minutes (about 10 in testing). */
const RECENT_SIGN_IN = 'For your security, this change needs a fresh sign-in. Sign out, sign in again, then make the change within the next few minutes.';

const MESSAGES: Record<string, { text: string; specific?: boolean }> = {
  ACCOUNT_UNAVAILABLE: { text: 'This account is not available. Contact your institution administrator.' },
  AUTHENTICATION_REQUIRED: { text: 'Sign in to continue.' },
  BAD_REQUEST: { text: 'The request could not be understood. Check the form and try again.', specific: true },
  BUSINESS_RULE_VIOLATION: { text: 'This action is not allowed at this stage.', specific: true },
  CATEGORY_MINIMUM_EXCEEDS_COUNT: { text: 'The required supervisor categories need more supervisors than the total allowed.', specific: true },
  CONCURRENT_MODIFICATION: { text: 'Someone else changed this record while you were working. Reload it and try again.' },
  CSRF_VALIDATION_FAILED: { text: 'Your session check failed. Reload the page and try again.' },
  DUPLICATE_OPERATION: { text: 'This was already done. Reload to see the result.' },
  EMAIL_TWO_STEP_UNAVAILABLE: { text: 'Email codes are not available for this account. Use your authenticator app.' },
  INTERNAL_SERVER_ERROR: { text: SERVER_FAULT },
  INVALID_CREDENTIALS: { text: 'The email or password is not correct.' },
  INVALID_MFA_CHALLENGE: { text: 'This sign-in step has expired. Start signing in again.' },
  INVALID_MFA_CODE: { text: 'That code is not correct or has expired.' },
  INVALID_STATE_TRANSITION: { text: 'This record has moved on and the action no longer applies. Reload it.', specific: true },
  INVALID_VERIFICATION_CHALLENGE: { text: 'This verification has expired. Start again.' },
  INVITATION_COOLDOWN: { text: 'An invitation was sent recently. Wait a little before sending another.' },
  MFA_ENROLLMENT_REQUIRED: { text: 'Set up two-step verification to continue.' },
  PAYLOAD_TOO_LARGE: { text: 'The file is too large.' },
  RATE_LIMITED: { text: 'Too many attempts. Wait a minute and try again.' },
  RECENT_VERIFICATION_REQUIRED: { text: RECENT_SIGN_IN },
  RESOURCE_NOT_FOUND: { text: 'This item was not found, or you do not have access to it.' },
  SERVICE_UNAVAILABLE: { text: 'The service is temporarily unavailable. Try again shortly.' },
  SESSION_EXPIRED: { text: 'Your session has expired. Sign in again.' },
  SUPPORT_SCOPE_VIOLATION: { text: 'Support access does not cover this action.' },
  UNSUPPORTED_MEDIA_TYPE: { text: 'This file type is not accepted. Upload a PDF.' },
  VALIDATION_ERROR: { text: 'Some fields need attention.', specific: true },
  // Raised by the client itself.
  NETWORK_ERROR: { text: 'Could not reach the service. Check your connection.' },
  TIMEOUT: { text: 'The service took too long to respond. Try again.' },
};

const BY_STATUS: Record<number, string> = {
  401: 'Sign in to continue.',
  403: 'You do not have permission to do this.',
  404: 'This item was not found, or you do not have access to it.',
  409: 'Someone else changed this record while you were working. Reload it and try again.',
  413: 'The file is too large.',
  429: 'Too many attempts. Wait a minute and try again.',
};

/** The message to show for a backend error code. */
export function messageForCode(code: string, status: number, serverMessage?: string): string {
  // The backend sends a stale recent verification as a plain FORBIDDEN, so recognise it by its wording.
  if (/recent verification/i.test(serverMessage ?? '')) return RECENT_SIGN_IN;
  const entry = MESSAGES[code];
  if (entry?.specific && serverMessage?.trim()) return serverMessage;
  if (entry) return entry.text;
  if (serverMessage?.trim()) return serverMessage;
  return BY_STATUS[status] ?? (status >= 500 ? SERVER_FAULT : 'Something went wrong. Try again.');
}

/** Text for any caught error. Server faults carry the request id so support can trace them. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.status >= 500 && error.requestId ? `${error.message} (Reference: ${error.requestId})` : error.message;
  if (error instanceof Error) return error.message;
  return String(error);
}
