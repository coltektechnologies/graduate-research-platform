/** Minimum length for new passwords. */
export const MIN_NEW_PASSWORD_LENGTH = 12;

export type PasswordScore = 0 | 1 | 2 | 3 | 4;

/** Scores a password from 0 to 4 using length and character variety. */
export const scorePassword = (password: string): PasswordScore => {
  if (!password) return 0;
  let score = 0;
  if (password.length >= MIN_NEW_PASSWORD_LENGTH) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (password.length < MIN_NEW_PASSWORD_LENGTH) score = Math.min(score, 1);
  return score as PasswordScore;
};
