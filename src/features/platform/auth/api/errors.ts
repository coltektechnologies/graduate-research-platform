import type { AuthErrorCode } from '@/features/platform/auth/types';

/** Error with a code the screens map to a message. */
export class AuthError extends Error {
  readonly code: AuthErrorCode;

  constructor(code: AuthErrorCode) {
    super(code);
    this.name = 'AuthError';
    this.code = code;
  }
}

export const isAuthError = (error: unknown): error is AuthError => error instanceof AuthError;
