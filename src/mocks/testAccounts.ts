import { ROLE_CONFIG } from '@/shared/config/roles';
import type { RoleKey } from '@/shared/types/platform';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Reads VITE_TEST_ACCOUNTS ("ROLE=email,ROLE=email") so testers can sign in
 * with their own addresses. Unknown roles and invalid emails are ignored.
 */
export const parseTestAccounts = (value: string | undefined): Partial<Record<RoleKey, string>> => {
  const result: Partial<Record<RoleKey, string>> = {};
  for (const pair of (value ?? '').split(',')) {
    const [rawRole = '', rawEmail = ''] = pair.split('=');
    const role = rawRole.trim().toUpperCase();
    const email = rawEmail.trim().toLowerCase();
    if (Object.hasOwn(ROLE_CONFIG, role) && EMAIL_PATTERN.test(email)) result[role as RoleKey] = email;
  }
  return result;
};

export const TEST_ACCOUNT_EMAILS = parseTestAccounts(import.meta.env.VITE_TEST_ACCOUNTS);
