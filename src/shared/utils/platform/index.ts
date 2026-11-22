import type { Institution, PilotTiming, PilotWindow } from '@/shared/types/platform';

const DAY_MS = 86_400_000;
/** Pilots within this many days of their end are "ending soon". */
export const PILOT_ENDING_SOON_DAYS = 7;

/** Whole days from `now` to the pilot end. Negative (days since) once the pilot has ended. */
export const pilotDaysRemaining = (pilot: PilotWindow, now: Date): number => {
  const diff = (new Date(pilot.end).getTime() - now.getTime()) / DAY_MS;
  return diff >= 0 ? Math.ceil(diff) : Math.floor(diff);
};

/** Where a pilot stands today: not started, running, ending soon or expired. */
export const pilotTiming = (pilot: PilotWindow, now: Date): PilotTiming => {
  if (new Date(pilot.start).getTime() > now.getTime()) return 'upcoming';
  if (new Date(pilot.end).getTime() < now.getTime()) return 'expired';
  const remaining = pilotDaysRemaining(pilot, now);
  if (remaining <= PILOT_ENDING_SOON_DAYS) return 'ending_soon';
  return 'active';
};

/** True when a tenant is in pilot and the pilot has not been decided yet. */
export const isOpenPilot = (institution: Institution): boolean =>
  institution.lifecycle === 'pilot' && institution.pilot !== null && institution.pilot.decision === 'none';

/** Days until a future date, rounded up. */
export const daysBetween = (from: Date, to: string): number => Math.ceil((new Date(to).getTime() - from.getTime()) / DAY_MS);

/** Minutes until a future time, never below zero. */
export const minutesBetween = (from: Date, to: string): number =>
  Math.max(0, Math.round((new Date(to).getTime() - from.getTime()) / 60_000));
export { compareTickets, isTicketOpen, isUrgentTicket } from './tickets';
