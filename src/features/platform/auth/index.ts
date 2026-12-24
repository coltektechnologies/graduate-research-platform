// Authentication feature: sign in, recovery, invitations and platform MFA.
export { AuthBrand, AuthCard, AuthLayout, type AuthCardProps, type AuthLayoutProps, type AuthPanelContent } from './components/AuthLayout';
export { AccessUnavailableScreen, type AccessUnavailableScreenProps } from './components/screens/AccessUnavailableScreen';
export { CreatePasswordScreen, type CreatePasswordScreenProps } from './components/screens/CreatePasswordScreen';
export { ExpiredInvitationScreen, type ExpiredInvitationScreenProps } from './components/screens/ExpiredInvitationScreen';
export { ForgotPasswordScreen, type ForgotPasswordScreenProps } from './components/screens/ForgotPasswordScreen';
export { InstitutionSignInScreen, type InstitutionSignInScreenProps } from './components/screens/InstitutionSignInScreen';
export { InvitationScreen, type InvitationScreenProps } from './components/screens/InvitationScreen';
export { PlatformMfaSetupScreen, PlatformMfaVerifyScreen, type PlatformMfaScreenProps } from './components/screens/PlatformMfaScreens';
export { PlatformSignInScreen, type PlatformSignInScreenProps } from './components/screens/PlatformSignInScreen';
export { ResetLinkSentScreen, type ResetLinkSentScreenProps } from './components/screens/ResetLinkSentScreen';
export { recoveryUsesCode } from './api/authApi';
export { restoreLiveSession, signOutLive, switchLiveWorkspace } from './api/session';
export { isAuthLive } from './config';
export type { PlatformNextStep, TenantBranding } from './types';
