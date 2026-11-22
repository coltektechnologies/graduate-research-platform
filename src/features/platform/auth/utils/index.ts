/** Any registered address works: personal providers or an organisation's own domain. */
export { isEmail } from '@/shared/utils/email';

/** Formats a six-digit code as "123 456" while typing. */
export const formatCode = (value: string): string => {
  const digits = value.replace(/\D/g, '').slice(0, 6);
  return digits.length > 3 ? `${digits.slice(0, 3)} ${digits.slice(3)}` : digits;
};
