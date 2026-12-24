import type { PlatformRole, PlatformStaff, SessionUser } from '@/shared/types/platform';
import * as live from '@/features/platform/platform-admin/api/live';


export interface InviteStaffInput {
  name: string;
  email: string;
  role: PlatformRole;
  expiryHours: number;
  welcomeNote: string;
  /** Reference to the written approval for this access. */
  approvalReference: string;
  reason: string;
}

export const listStaff = (): Promise<PlatformStaff[]> =>
  live.listStaff();

export const getStaff = (id: string): Promise<PlatformStaff> => (live.getStaff(id));

/** The backend checks addresses on invite, so nothing is checked ahead of it. */
export const isStaffEmailTaken = (_email: string): boolean =>
  false;

export const inviteStaff = (_user: SessionUser, input: InviteStaffInput): Promise<PlatformStaff> =>
  live.inviteStaff(input);

export const changeStaffRole = (_user: SessionUser, id: string, role: PlatformRole, reason: string, expectedVersion: number): Promise<PlatformStaff> =>
  live.runStaffAction(id, 'change-role', expectedVersion, reason, role);

export const suspendStaff = (_user: SessionUser, id: string, reason: string, expectedVersion: number): Promise<PlatformStaff> =>
  live.runStaffAction(id, 'suspend', expectedVersion, reason);

export const reactivateStaff = (_user: SessionUser, id: string, note: string, expectedVersion: number): Promise<PlatformStaff> =>
  live.runStaffAction(id, 'reactivate', expectedVersion, note);

export const resetStaffMfa = (_user: SessionUser, id: string, reason: string, expectedVersion: number): Promise<PlatformStaff> =>
  live.runStaffAction(id, 'reset-mfa', expectedVersion, reason);
