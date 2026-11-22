import type { RoleKey } from './session';

/** Details a user maintains themselves. */
export interface PersonalDetails {
  displayName: string;
  phone: string;
}

/** Details controlled by the institution and changed through review. */
export interface OfficialDetails {
  officialName: string;
  institutionalEmail: string;
  programme: string;
  department: string;
  staffTitle: string;
}

export interface AccountProfile {
  /** Same id as the session user. */
  id: string;
  personal: PersonalDetails;
  official: OfficialDetails;
  institutionName: string;
  accountState: 'active' | 'suspended';
}

/** Where and when the current session was verified. */
export interface SessionDevice {
  device: string;
  lastVerifiedAt: string;
  location: string;
}

/** An institution role the user may switch into. */
export interface AcademicContext {
  id: string;
  institutionId: string;
  institutionName: string;
  institutionShortName: string;
  /** Role the session takes on when this context is active. */
  role: RoleKey;
  roleLabel: string;
  scope: string;
  note: string;
}

export type OfficialField = keyof OfficialDetails;

export type ChangeRequestStatus = 'pending' | 'approved' | 'rejected';

export interface ProfileChangeRequest {
  id: string;
  /** Request number shown to people, e.g. "PCR-0182". */
  reference: string;
  institutionId: string;
  userId: string;
  userName: string;
  userRole: string;
  field: OfficialField;
  currentValue: string;
  requestedValue: string;
  reason: string;
  submittedAt: string;
  status: ChangeRequestStatus;
  decisionNote: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
  supportingNote: string | null;
}
