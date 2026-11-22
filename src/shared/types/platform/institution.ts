/** Tenant lifecycle states. */
export type InstitutionLifecycle =
  | "onboarding"
  | "pilot"
  | "active"
  | "suspended"
  | "closed";

/** Pilot timing derived from the pilot window and today's date. */
export type PilotTiming = "upcoming" | "active" | "ending_soon" | "expired";

/** Outcome recorded when a pilot window is decided. */
export type PilotDecision = "none" | "converted" | "extended" | "ended";

export type ReadinessState = "configured" | "pending" | "needs_action";

export type HealthSignal = "healthy" | "attention" | "degraded";

export interface PilotExtension {
  id: string;
  previousEnd: string;
  newEnd: string;
  reason: string;
  recordedAt: string;
  recordedBy: string;
}

export interface PilotWindow {
  start: string;
  end: string;
  /** End date set when the pilot was created. Kept even after extensions. */
  originalEnd: string;
  decision: PilotDecision;
  decidedAt: string | null;
  extensions: PilotExtension[];
}

export type AdminInvitationState = "invited" | "active" | "expired";

export interface InstitutionAdminContact {
  name: string;
  email: string;
  title: string;
  state: AdminInvitationState;
  invitedAt: string;
  /** Invitation link expiry while the admin has not activated. */
  expiresAt: string | null;
  activatedAt: string | null;
}

export interface InstitutionReadiness {
  academicStructure: ReadinessState;
  workflowPolicy: ReadinessState;
  branding: ReadinessState;
}

export type OnboardingStepId =
  | "tenant"
  | "invitation"
  | "activation"
  | "academic"
  | "workflow"
  | "branding";

export interface LifecycleEvent {
  id: string;
  at: string;
  title: string;
  actor: string;
  actorRole: string;
  note: string;
}

export interface SuspensionRecord {
  at: string;
  reason: string;
  by: string;
}

export interface ClosureRecord {
  effectiveDate: string;
  reason: string;
  retention: string;
  exportOption: string;
  recordedAt: string;
}

export interface Institution {
  id: string;
  name: string;
  shortName: string;
  tenantKey: string;
  country: string;
  region: string;
  timezone: string;
  lifecycle: InstitutionLifecycle;
  pilot: PilotWindow | null;
  primaryAdmin: InstitutionAdminContact;
  readiness: InstitutionReadiness;
  health: HealthSignal;
  healthNote: string;
  users: number;
  researchCases: number;
  createdAt: string;
  suspension: SuspensionRecord | null;
  closure: ClosureRecord | null;
  history: LifecycleEvent[];
  /** Record version used to detect edits made by someone else. */
  version: number;
}
