import type { RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { platformPage } from './helpers';

/** Signed-out pages: sign in, recovery, invitations and platform MFA. */
export const authRoutes: RouteObject[] = [
  platformPage(PATHS.auth.signIn, 'Sign in', () => import('@/app/pages/platform/auth/InstitutionSignInPage')),
  platformPage(PATHS.auth.forgotPassword, 'Reset password', () => import('@/app/pages/platform/auth/ForgotPasswordPage')),
  platformPage(PATHS.auth.resetLinkSent, 'Check your inbox', () => import('@/app/pages/platform/auth/ResetLinkSentPage')),
  platformPage(PATHS.auth.createPassword, 'Create a new password', () => import('@/app/pages/platform/auth/CreatePasswordPage')),
  platformPage(PATHS.auth.invitation, 'Set up your account', () => import('@/app/pages/platform/auth/InvitationPage')),
  platformPage(PATHS.auth.invitationExpired, 'Invitation expired', () => import('@/app/pages/platform/auth/ExpiredInvitationPage')),
  platformPage(PATHS.auth.accessUnavailable, 'Access unavailable', () => import('@/app/pages/platform/auth/AccessUnavailablePage')),
  platformPage(PATHS.auth.platformSignIn, 'Platform sign in', () => import('@/app/pages/platform/auth/PlatformSignInPage')),
  platformPage(PATHS.auth.platformMfaSetup, 'Secure your account', () => import('@/app/pages/platform/auth/PlatformMfaSetupPage')),
  platformPage(PATHS.auth.platformMfaVerify, 'Verify it’s you', () => import('@/app/pages/platform/auth/PlatformMfaVerifyPage')),
];
