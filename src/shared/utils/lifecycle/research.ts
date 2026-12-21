import type { Attention, CaseStage, ResearchCase, SubmissionKind, ThesisVersion, TitleEntry } from '@/shared/types/lifecycle';

const DAY_MS = 86_400_000;

/** "Final Thesis v3" / "Draft Thesis v1". */
export const versionLabel = (version: Pick<ThesisVersion, 'kind' | 'number'>): string =>
  `${version.kind === 'draft' ? 'Draft' : 'Final'} Thesis v${version.number}`;

export const submissionKindLabel = (kind: SubmissionKind): string => (kind === 'draft' ? 'Draft Thesis' : 'Final Thesis');

/** Whole days from `now` until `iso`. Negative when the date has passed. */
export const daysBetween = (now: Date, iso: string): number => Math.ceil((new Date(iso).getTime() - now.getTime()) / DAY_MS);

/** Attention level for a deadline. */
export const attentionForDue = (dueAt: string | null, now: Date, dueSoonDays = 3): Attention => {
  if (!dueAt) return 'normal';
  const days = daysBetween(now, dueAt);
  if (days < 0) return 'overdue';
  if (days <= dueSoonDays) return 'due_soon';
  return 'normal';
};

/** The approved title, or null before one is approved. */
export const approvedTitle = (researchCase: Pick<ResearchCase, 'titles'>): TitleEntry | null =>
  [...researchCase.titles].reverse().find((entry) => entry.status === 'approved') ?? null;

/** The latest title proposal or amendment, whatever its state. */
export const latestTitle = (researchCase: Pick<ResearchCase, 'titles'>): TitleEntry | null => researchCase.titles.at(-1) ?? null;

/** Title shown for the case: approved title first, otherwise the latest proposal. */
export const caseTitle = (researchCase: Pick<ResearchCase, 'titles'>): string =>
  approvedTitle(researchCase)?.title ?? latestTitle(researchCase)?.title ?? '';

/** The newest immutable thesis version, if any. */
export const currentVersion = (researchCase: Pick<ResearchCase, 'versions'>): ThesisVersion | null =>
  [...researchCase.versions].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0] ?? null;

/** Lifecycle steps shown in the case progress tracker, in order. */
export const PROGRESS_STEPS = ['research_active', 'internal_review', 'external_review', 'defense', 'completion'] as const;
export type ProgressStep = (typeof PROGRESS_STEPS)[number];

const STEP_FOR_STAGE: Record<CaseStage, ProgressStep> = {
  title_approval: 'research_active',
  research_active: 'research_active',
  internal_review: 'internal_review',
  corrections: 'internal_review',
  department_clearance: 'internal_review',
  external_review: 'external_review',
  defense: 'defense',
  completion: 'completion',
  completed: 'completion',
};

/** Index of the current progress step. Completed cases report every step done. */
export const progressIndex = (stage: CaseStage): number =>
  stage === 'completed' ? PROGRESS_STEPS.length : PROGRESS_STEPS.indexOf(STEP_FOR_STAGE[stage]);
