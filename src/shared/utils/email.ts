/**
 * Email rules shared by every form.
 * Any well-formed address is accepted: a personal provider (Gmail, Outlook…)
 * or an organisation's own domain. People sign in with the address they were
 * registered under.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (value: string): string => value.trim().toLowerCase();

export const isEmail = (value: string): boolean => EMAIL_PATTERN.test(value.trim());

export const emailDomain = (value: string): string => normalizeEmail(value).split('@')[1] ?? '';

/** Reads a comma-separated domain list, e.g. "coltek.com, uenr.edu.gh". */
export const parseEmailDomains = (value: string | undefined): string[] =>
  (value ?? '')
    .split(',')
    .map((domain) => domain.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean);

/** True for a valid address on an allowed domain. An empty list allows every provider. */
export const isAllowedEmail = (value: string, allowedDomains: readonly string[]): boolean =>
  isEmail(value) && (allowedDomains.length === 0 || allowedDomains.includes(emailDomain(value)));
