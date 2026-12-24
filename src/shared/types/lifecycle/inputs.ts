import type { ReviewStatus, StoredFile } from './research';

/** A proposed research title, or a formal amendment when one is already approved. */
export interface TitleInput {
  title: string;
  note: string;
}

/** A student's progress on a correction cycle before submitting. */
export interface CorrectionProgress {
  addressed: Record<string, boolean>;
  response: string;
  workingFile: StoredFile | null;
}

/** One supervisor's decision on the exact thesis version under review. */
export interface ReviewDecisionInput {
  decision: Exclude<ReviewStatus, 'pending'>;
  comment: string;
  attachment: StoredFile | null;
}

/** A supervisor's check of corrected work against the cycle. */
export interface VerificationInput {
  verified: Record<string, boolean>;
  outcome: 'clear' | 'return';
  note: string;
}
