import { roleLabel } from '@/shared/config/roles';
import type { MfaState, PlatformRole, PlatformStaff, SessionUser } from '@/shared/types/platform';
import { createId, mockMutation, mockQuery, nowIso, recordAudit, staffTable } from '@/mocks';

export interface InviteStaffInput {
  name: string;
  email: string;
  role: PlatformRole;
  expiryHours: number;
  welcomeNote: string;
}

export const listStaff = (): Promise<PlatformStaff[]> =>
  mockQuery(() => staffTable.list().sort((a, b) => a.name.localeCompare(b.name)), { empty: () => [] });

export const getStaff = (id: string): Promise<PlatformStaff> => mockQuery(() => staffTable.get(id));

export const isStaffEmailTaken = (email: string): boolean =>
  staffTable.list().some((staff) => staff.email === email.trim().toLowerCase());

const auditSecurity = (user: SessionUser, staff: PlatformStaff, action: string, summary: string, reason: string | null = null) =>
  recordAudit({
    actorName: user.name,
    actorRole: roleLabel(user.role),
    action,
    summary,
    targetLabel: staff.name,
    institutionId: null,
    institutionName: null,
    category: 'security',
    scope: 'platform',
    reason,
  });

const versionOf = (id: string) => () => staffTable.get(id).version;

/** Applies a change, logs it on the account's activity and bumps the version. */
const applyChange = (id: string, activity: string, patch: Partial<PlatformStaff>) =>
  staffTable.update(id, (current) => ({
    ...patch,
    activity: [{ id: createId('act'), at: nowIso(), text: activity }, ...current.activity],
    version: current.version + 1,
  }));

export const inviteStaff = (user: SessionUser, input: InviteStaffInput): Promise<PlatformStaff> =>
  mockMutation(() => {
    const staff = staffTable.insert({
      id: createId('stf'),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      role: input.role,
      state: 'invited',
      mfa: 'not_enrolled',
      createdAt: nowIso(),
      createdBy: user.name,
      lastActiveAt: null,
      suspension: null,
      activity: [
        { id: createId('act'), at: nowIso(), text: `Invited by ${user.name} · invitation valid for ${input.expiryHours} hours` },
        ...(input.welcomeNote.trim() ? [{ id: createId('act'), at: nowIso(), text: `Welcome note: ${input.welcomeNote.trim()}` }] : []),
      ],
      version: 1,
    });
    auditSecurity(user, staff, 'Platform staff invited', `Role: ${roleLabel(staff.role)} · expires in ${input.expiryHours} hours`);
    return staff;
  });

export const changeStaffRole = (user: SessionUser, id: string, role: PlatformRole, reason: string, expectedVersion: number): Promise<PlatformStaff> =>
  mockMutation(
    () => {
      const previous = staffTable.get(id).role;
      const updated = applyChange(id, `Role changed from ${roleLabel(previous)} to ${roleLabel(role)}`, { role });
      auditSecurity(user, updated, 'Platform role changed', `${roleLabel(previous)} → ${roleLabel(role)}`, reason);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

export const suspendStaff = (user: SessionUser, id: string, reason: string, expectedVersion: number): Promise<PlatformStaff> =>
  mockMutation(
    () => {
      const updated = applyChange(id, 'Account suspended; active sessions ended', { state: 'suspended', suspension: { at: nowIso(), reason, by: user.name } });
      auditSecurity(user, updated, 'Platform account suspended', reason, reason);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

export const reactivateStaff = (user: SessionUser, id: string, note: string, expectedVersion: number): Promise<PlatformStaff> =>
  mockMutation(
    () => {
      const updated = applyChange(id, 'Account reactivated', { state: 'active', suspension: null });
      auditSecurity(user, updated, 'Platform account reactivated', note, note);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );

export const resetStaffMfa = (user: SessionUser, id: string, reason: string, expectedVersion: number): Promise<PlatformStaff> =>
  mockMutation(
    () => {
      const mfa: MfaState = 'reset_pending';
      const updated = applyChange(id, 'MFA reset; fresh enrolment required', { mfa });
      auditSecurity(user, updated, 'Platform MFA reset', reason, reason);
      return updated;
    },
    { expectedVersion, currentVersion: versionOf(id) },
  );
