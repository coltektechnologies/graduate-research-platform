import type { RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { platformPage } from './helpers';

/** Account pages for every signed-in user, shown in the account frame. */
export const accountRoutes: RouteObject[] = [
  platformPage(
    PATHS.account.profile,
    'Your profile',
    () => import('@/app/pages/platform/account/ProfilePage'),
    'Identity, contact and institution-managed details for this Gale account.',
    { crumb: 'Profile' },
  ),
  platformPage(
    PATHS.account.security,
    'Account & settings',
    () => import('@/app/pages/platform/account/SecurityPage'),
    'Security, session, appearance and access controls for your Gale account.',
    { crumb: 'Settings' },
  ),
  platformPage(
    PATHS.account.appearance,
    'Appearance',
    () => import('@/app/pages/platform/account/AppearancePage'),
    'Choose how Gale looks on this device without changing your account data.',
  ),
  platformPage(
    PATHS.account.academicContext,
    'Switch academic context',
    () => import('@/app/pages/platform/account/AcademicContextPage'),
    'Choose which authorized academic institution role or context is active for this session.',
    { crumb: 'Academic context' },
  ),
  platformPage(
    PATHS.account.officialChange,
    'Request an official-detail change',
    () => import('@/app/pages/platform/account/OfficialChangePage'),
    'Submit a controlled request for institution-managed information that you cannot edit directly.',
    { crumb: 'Official details' },
  ),
  platformPage(PATHS.account.signOut, 'Sign out', () => import('@/app/pages/platform/account/SignOutPage'), undefined, { layout: 'plain' }),
];
