import type { PasswordStrength } from '../types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (value: string): boolean => EMAIL_PATTERN.test(value.trim());

/** Minimum password length for new passwords. */
export const MIN_NEW_PASSWORD_LENGTH = 12;

/** Scores a password from 0 to 4 using length and character variety. */
export const scorePassword = (password: string): PasswordStrength['score'] => {
  if (!password) return 0;
  let score = 0;
  if (password.length >= MIN_NEW_PASSWORD_LENGTH) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (password.length < MIN_NEW_PASSWORD_LENGTH) score = Math.min(score, 1);
  return score as PasswordStrength['score'];
};

/** Formats a six-digit code as "123 456" while typing. */
export const formatCode = (value: string): string => {
  const digits = value.replace(/\D/g, '').slice(0, 6);
  return digits.length > 3 ? `${digits.slice(0, 3)} ${digits.slice(3)}` : digits;
};
