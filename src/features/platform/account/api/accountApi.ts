import type {
  AcademicContext,
  AccountProfile,
  OfficialField,
  PersonalDetails,
  ProfileChangeRequest,
  SessionDevice,
  SessionUser,
} from '@/shared/types/platform';
import * as live from '@/features/platform/account/api/live';

export interface AccountOverview {
  profile: AccountProfile;
  device: SessionDevice;
  pendingRequests: ProfileChangeRequest[];
}

/** Subscribe to account data changes. */
export const subscribeToAccount = live.subscribeToAccountBackend;

export const getAccountOverview = (user: SessionUser): Promise<AccountOverview> =>
  live.getOverview(user);

export const updatePersonalDetails = (user: SessionUser, personal: PersonalDetails): Promise<AccountProfile> =>
  live.updatePersonal(user, personal);

export const changePassword = (current: string, next: string): Promise<void> =>
  live.changePassword(current, next);

/** Institution roles the user is authorized for. Accounts in one institution get that one context. */
export const getAcademicContexts = (user: SessionUser): Promise<AcademicContext[]> =>
  live.listContexts(user);

/** True when this context is the one the session is using. */
export const isCurrentContext = (user: SessionUser, context: AcademicContext): boolean =>
  user.activeContextId
    ? user.activeContextId === context.id
    : context.institutionId === user.institutionId && context.role === user.role;

/** Moves the session into another authorized institution context. */
export const switchAcademicContext = (user: SessionUser, context: AcademicContext): Promise<SessionUser> =>
  live.switchContext(user, context);

export interface OfficialChangeInput {
  field: OfficialField;
  requestedValue: string;
  reason: string;
}

/** Sends an official-detail change to the institution for review. */
export const submitOfficialChange = (user: SessionUser, input: OfficialChangeInput): Promise<ProfileChangeRequest> =>
  live.submitOfficialChange(user, input.field, input.requestedValue, input.reason);

// ---------------------------------------------------------------- signed-in devices and email two-step (backend only)

/** True when the account pages talk to the backend, which adds device and email two-step controls. */

export const listSessions = live.listSessions;
export const signOutSession = live.signOutSession;
export const signOutEverywhere = live.signOutEverywhere;
export const getEmailTwoStep = live.getEmailTwoStep;
export const requestEmailTwoStep = live.requestEmailTwoStep;
export const confirmEmailTwoStep = live.confirmEmailTwoStep;
export const WRONG_PASSWORD = live.WRONG_PASSWORD;
export const LIVE_REQUEST_FIELDS = live.LIVE_REQUEST_FIELDS;
export type { BackendSession, EmailTwoStep } from '@/features/platform/account/api/live';
