import { APP_CONFIG } from '@/shared/config/app';

/** What a visitor fills in on the About page enquiry form. */
export interface Enquiry {
  name: string;
  institution: string;
  email: string;
  /** The role's label as shown, e.g. "Graduate School". */
  role: string;
  message: string;
}

export type EnquiryResult =
  | { ok: true }
  /** No access key is set for this build, so nothing can be sent. */
  | { ok: false; reason: 'not-configured' }
  /** The mail service answered and refused; `message` is its own words when it gave any. */
  | { ok: false; reason: 'rejected'; message?: string }
  /** The request never got an answer. */
  | { ok: false; reason: 'network' };

interface SendOptions {
  accessKey?: string;
  /** Set when the hidden spam trap was filled in: report success and send nothing. */
  isBot?: boolean;
  fetchImpl?: typeof fetch;
}

/** Web3Forms answers with this shape. */
interface Web3FormsReply {
  success?: boolean;
  message?: string;
}

/**
 * Emails an enquiry to the Gale inbox through Web3Forms, which forwards each
 * submission to the address its access key belongs to.
 */
export async function sendEnquiry(enquiry: Enquiry, options: SendOptions = {}): Promise<EnquiryResult> {
  const { accessKey = APP_CONFIG.enquiry.accessKey, isBot = false, fetchImpl = fetch } = options;
  if (isBot) return { ok: true };
  if (!accessKey) return { ok: false, reason: 'not-configured' };

  // Sent as plain form data, as an HTML form would. JSON would make the
  // browser ask Web3Forms for cross-site permission first, which it refuses.
  const body = new FormData();
  const fields: Record<string, string> = {
    access_key: accessKey,
    subject: `New ${APP_CONFIG.workspace.name} enquiry from ${enquiry.institution}`,
    from_name: `${APP_CONFIG.workspace.name} website`,
    name: enquiry.name,
    email: enquiry.email,
    institution: enquiry.institution,
    role: enquiry.role,
    message: enquiry.message || '(No message)',
  };
  for (const [key, value] of Object.entries(fields)) body.append(key, value);

  try {
    const response = await fetchImpl(APP_CONFIG.enquiry.endpoint, { method: 'POST', body });
    const reply = (await response.json().catch(() => null)) as Web3FormsReply | null;
    if (response.ok && reply?.success) return { ok: true };
    return { ok: false, reason: 'rejected', message: reply?.message };
  } catch {
    return { ok: false, reason: 'network' };
  }
}
