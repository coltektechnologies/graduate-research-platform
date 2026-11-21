import type { BadgeTone } from '@/shared/components/ui';
import type { Institution, PilotTiming } from '@/shared/types/platform';

/** How urgently an institution needs Platform Admin attention. */
export type AttentionLevel = 'normal' | 'review_soon' | 'decision_required' | 'suspended';

/** Institution with values derived from today's date. */
export interface InstitutionView extends Institution {
  pilotTiming: PilotTiming | null;
  /** Days left in the pilot. Negative once expired. */
  pilotDaysRemaining: number | null;
  /** Days until an upcoming pilot starts. */
  pilotStartsIn: number | null;
  attention: AttentionLevel;
}

export interface AttentionItem {
  id: string;
  title: string;
  status: string;
  tone: BadgeTone;
  area: string;
  /** Where "Open" goes. Built by the screen from `target`. */
  target:
    | { kind: 'pilot'; institutionId: string }
    | { kind: 'institution'; institutionId: string }
    | { kind: 'suspension'; institutionId: string }
    | { kind: 'staff'; staffId: string }
    | { kind: 'incident'; incidentId: string }
    | { kind: 'access' };
}

export interface DashboardSummary {
  institutions: { total: number; active: number };
  pilots: { active: number; endingSoon: number };
  support: { open: number; escalated: number };
  health: { degraded: number };
  attention: AttentionItem[];
  attentionCounts: { endingSoon: number; decisions: number; suspended: number; security: number; health: number };
}

export interface PilotPortfolio {
  activePilots: number;
  endingSoon: number;
  expired: number;
  convertedThisQuarter: number;
  pilots: InstitutionView[];
}

/** Every Platform Admin destination. Built by the app from its route paths. */
export interface PlatformAdminLinks {
  dashboard: string;
  institutions: string;
  createInstitution: string;
  pilots: string;
  institution: (institutionId: string) => string;
  onboarding: (institutionId: string) => string;
  initialAdmin: (institutionId: string) => string;
  pilot: (institutionId: string) => string;
  convertPilot: (institutionId: string) => string;
  pilotDecision: (institutionId: string) => string;
  suspension: (institutionId: string) => string;
  closure: (institutionId: string) => string;
  history: (institutionId: string) => string;
  support: string;
  supportTicket: (ticketId: string) => string;
  supportAccess: string;
  staff: string;
  inviteStaff: string;
  staffMember: (staffId: string) => string;
  staffRole: (staffId: string) => string;
  staffSuspension: (staffId: string) => string;
  staffMfa: (staffId: string) => string;
  health: string;
  incident: (incidentId: string) => string;
  audit: string;
  auditEvent: (eventId: string) => string;
  settings: string;
  securityDefaults: string;
}

export interface LinksProps {
  links: PlatformAdminLinks;
}

export interface CreateInstitutionInput {
  name: string;
  shortName: string;
  tenantKey: string;
  lifecycle: 'pilot' | 'active';
  pilotStart: string;
  pilotEnd: string;
  adminName: string;
  adminEmail: string;
  adminTitle: string;
  timezone: string;
  country: string;
  branding: string;
  baseline: string;
}

export interface ReplaceAdminInput {
  name: string;
  email: string;
  title: string;
  reason: string;
}

export interface ClosureInput {
  effectiveDate: string;
  reason: string;
  retention: string;
  exportOption: string;
}
