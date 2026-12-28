import { createElement } from 'react';
import type { RouteObject } from 'react-router-dom';
import { GuestGate } from '@/app/router/GuestGate';
import { PATHS } from '@/app/router/paths';
import { platformPage } from './helpers';

/** Sign-in pages. A signed-in person is sent to their workspace instead. */
const guestOnly: RouteObject = {
  element: createElement(GuestGate),
  children: [
    platformPage(PATHS.auth.signIn, 'Sign in', () => import('@/app/pages/platform/auth/InstitutionSignInPage')),
    platformPage(PATHS.auth.platformSignIn, 'Platform sign in', () => import('@/app/pages/platform/auth/PlatformSignInPage')),
    platformPage(PATHS.auth.forgotPassword, 'Reset password', () => import('@/app/pages/platform/auth/ForgotPasswordPage')),
  ],
};

/**
 * Signed-out pages: sign in, recovery, invitations and platform MFA.
 * Invitations, MFA and password links stay open to signed-in people, who may
 * follow an emailed link or be part-way through signing in.
 */
export const authRoutes: RouteObject[] = [
  guestOnly,
  platformPage(PATHS.auth.resetLinkSent, 'Check your inbox', () => import('@/app/pages/platform/auth/ResetLinkSentPage')),
  platformPage(PATHS.auth.createPassword, 'Create a new password', () => import('@/app/pages/platform/auth/CreatePasswordPage')),
  platformPage(PATHS.auth.invitation, 'Set up your account', () => import('@/app/pages/platform/auth/InvitationPage')),
  platformPage(PATHS.auth.acceptInvitation, 'Set up your account', () => import('@/app/pages/platform/auth/InvitationPage')),
  platformPage(PATHS.auth.examinerInvitation, 'Examination invitation', () => import('@/app/pages/examination/examiner/InvitationPage')),
  platformPage(PATHS.auth.invitationExpired, 'Invitation expired', () => import('@/app/pages/platform/auth/ExpiredInvitationPage')),
  platformPage(PATHS.auth.accessUnavailable, 'Access unavailable', () => import('@/app/pages/platform/auth/AccessUnavailablePage')),
  platformPage(PATHS.auth.platformMfaSetup, 'Secure your account', () => import('@/app/pages/platform/auth/PlatformMfaSetupPage')),
  platformPage(PATHS.auth.platformMfaVerify, 'Verify it’s you', () => import('@/app/pages/platform/auth/PlatformMfaVerifyPage')),
];
