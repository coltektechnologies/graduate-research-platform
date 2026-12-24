import type { Institution, SessionUser } from '@/shared/types/platform';
import { daysBetween, isOpenPilot, pilotDaysRemaining, pilotTiming } from '@/shared/utils/platform';
import type { AttentionLevel, ClosureInput, CreateInstitutionInput, DashboardSummary, InstitutionView, PilotPortfolio, ReplaceAdminInput } from '@/features/platform/platform-admin/types';
import * as live from '@/features/platform/platform-admin/api/live';


export class PlatformAdminError extends Error {
  readonly code: 'tenant_key_taken' | 'invalid_state';

  constructor(code: PlatformAdminError['code']) {
    super(code);
    this.name = 'PlatformAdminError';
    this.code = code;
  }
}

const attentionFor = (institution: Institution): AttentionLevel => {
  if (institution.lifecycle === 'suspended') return 'suspended';
  if (!isOpenPilot(institution) || !institution.pilot) return 'normal';
  const timing = pilotTiming(institution.pilot, new Date());
  if (timing === 'expired') return 'decision_required';
  if (timing === 'ending_soon') return 'review_soon';
  return 'normal';
};

/** Adds values derived from today's date. */
export const toView = (institution: Institution): InstitutionView => {
  const openPilot = isOpenPilot(institution) || institution.lifecycle === 'onboarding';
  return {
    ...institution,
    pilotTiming: openPilot && institution.pilot ? pilotTiming(institution.pilot, new Date()) : null,
    pilotDaysRemaining: openPilot && institution.pilot ? pilotDaysRemaining(institution.pilot, new Date()) : null,
    pilotStartsIn: openPilot && institution.pilot ? Math.max(0, daysBetween(new Date(), institution.pilot.start)) : null,
    attention: attentionFor(institution),
  };
};

export const getDashboard = (): Promise<DashboardSummary> =>
  live.getDashboard();

export const listInstitutions = (): Promise<InstitutionView[]> => (live.listInstitutions());

export const getInstitution = (id: string): Promise<InstitutionView> => (live.getInstitution(id));

export const getPilotPortfolio = (): Promise<PilotPortfolio> =>
  live.getPilotPortfolio();

/** The backend checks keys on create, so nothing is checked ahead of it. */
export const isTenantKeyTaken = (_key: string): boolean => false;

export const createInstitution = (_user: SessionUser, input: CreateInstitutionInput): Promise<Institution> =>
  live.createInstitution({
        key: input.tenantKey.trim().toUpperCase(),
        slug: input.tenantKey.trim().toLowerCase(),
        displayName: input.name.trim(),
        officialDomain: input.officialDomain.trim().toLowerCase(),
        officialContactEmail: input.officialContactEmail.trim().toLowerCase(),
        brandingName: input.shortName.trim() || undefined,
        plannedPilot: input.lifecycle === 'pilot' ? { startsAt: new Date(input.pilotStart).toISOString(), endsAt: new Date(input.pilotEnd).toISOString() } : undefined,
        initialAdmin: {
          fullName: input.adminName.trim(),
          email: input.adminEmail.trim().toLowerCase(),
          office: input.adminTitle.trim() || undefined,
          approvalReference: input.approvalReference.trim(),
        },
      });

export const resendAdminInvite = (_user: SessionUser, id: string): Promise<Institution> =>
  live.resendInitialAdmin(id);

export const replaceAdmin = (_user: SessionUser, id: string, input: ReplaceAdminInput, expectedVersion: number): Promise<Institution> =>
  live.replaceInitialAdmin(
        id,
        expectedVersion,
        { fullName: input.name.trim(), email: input.email.trim().toLowerCase(), office: input.title.trim() || undefined, approvalReference: input.approvalReference?.trim() ?? '' },
        input.reasonCode ?? 'nominee_changed',
      );

export const convertPilot = (_user: SessionUser, id: string, input: { effectiveDate: string; note: string }, expectedVersion: number): Promise<Institution> =>
  live.runInstitutionAction(id, 'convert-pilot', expectedVersion, input.note);

export const extendPilot = (_user: SessionUser, id: string, input: { newEnd: string; reason: string }, expectedVersion: number): Promise<Institution> =>
  live.extendPilot(id, input.newEnd, input.reason, expectedVersion);

export const suspendInstitution = (_user: SessionUser, id: string, reason: string, expectedVersion: number): Promise<Institution> =>
  live.runInstitutionAction(id, 'suspend', expectedVersion, reason);

export const reactivateInstitution = (_user: SessionUser, id: string, note: string, expectedVersion: number): Promise<Institution> =>
  live.runInstitutionAction(id, 'reactivate', expectedVersion, note);

export const closeInstitution = (_user: SessionUser, id: string, input: ClosureInput, expectedVersion: number): Promise<Institution> =>
  live.runInstitutionAction(id, 'close', expectedVersion, input.reason);

/** Admits an onboarding institution, as a pilot when a window is given, otherwise straight to Active. */
export const admitInstitution = (
  _user: SessionUser,
  id: string,
  input: { reason: string; pilot: { start: string; end: string } | null },
  expectedVersion: number,
): Promise<Institution> =>
  live.admitInstitution(
        id,
        expectedVersion,
        input.reason,
        input.pilot ? { startsAt: new Date(input.pilot.start).toISOString(), endsAt: new Date(input.pilot.end).toISOString() } : undefined,
      );
