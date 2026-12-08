import type { PanelTone } from '@/shared/components/ui';
import type { ResearchCase, Review, ThesisVersion } from '@/shared/types/lifecycle';
import { formatDate, formatShortDate, formatTime } from '@/shared/utils/format';
import { latestTitle } from '@/shared/utils/lifecycle';
import { ATTENTION_TEXT, COMMON, DEFENSE_TEXT } from '@/features/lifecycle/students/content';
import type { StudentCaseDetail, StudentLinks } from '@/features/lifecycle/students/types';

const DAY_MS = 86_400_000;

/** "Today · 07:48", "Yesterday · 14:22" or "8 Nov · 14:22". */
export const stamp = (iso: string, now: Date): string => {
  const at = new Date(iso).getTime();
  const startOfToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const day = at >= startOfToday ? COMMON.today : at >= startOfToday - DAY_MS ? COMMON.yesterday : formatShortDate(iso);
  return `${day} · ${formatTime(iso)}`;
};

export const reviewsFor = (reviews: Review[], versionId: string): Review[] => reviews.filter((review) => review.subjectId === versionId);

export const respondedCount = (reviews: Review[]): number => reviews.filter((review) => review.status !== 'pending').length;

export const versionUnderReview = (researchCase: ResearchCase): ThesisVersion | undefined =>
  researchCase.versions.find((version) => version.status === 'internal_review');

export interface AttentionItem {
  tone: PanelTone;
  text: string;
  linkLabel?: string;
  to?: string;
}

/** The single most relevant thing the student should know about the case right now. */
export const attentionFor = (detail: StudentCaseDetail, links: StudentLinks): AttentionItem | null => {
  const { researchCase, reviews, cycles, clearance } = detail;
  const openCycle = cycles.find((cycle) => cycle.status === 'open');
  if (openCycle) {
    return { tone: 'warning', text: ATTENTION_TEXT.correctionsOpen(formatDate(openCycle.dueAt)), linkLabel: 'Open Corrections', to: links.corrections(researchCase.id) };
  }
  const title = latestTitle(researchCase);
  if (title?.status === 'changes_requested' && researchCase.stage === 'title_approval') {
    return { tone: 'warning', text: ATTENTION_TEXT.titleChanges, linkLabel: 'Open title', to: links.title(researchCase.id) };
  }
  if (title?.status === 'submitted' || title?.status === 'amendment_requested') {
    return { tone: 'info', text: ATTENTION_TEXT.titlePending, linkLabel: 'Open title', to: links.title(researchCase.id) };
  }
  const underReview = versionUnderReview(researchCase);
  if (underReview) {
    const pending = reviewsFor(reviews, underReview.id).filter((review) => review.status === 'pending').length;
    if (pending > 0) return { tone: 'warning', text: ATTENTION_TEXT.pendingReview(pending), linkLabel: 'Open Reviews', to: links.reviews };
  }
  if (clearance?.status === 'pending') return { tone: 'info', text: ATTENTION_TEXT.clearancePending };
  if (clearance?.status === 'returned' && researchCase.stage === 'research_active') {
    return { tone: 'danger', text: ATTENTION_TEXT.clearanceReturned(clearance.remarks ?? ''), linkLabel: 'Open working draft', to: links.draft(researchCase.id) };
  }
  return null;
};

/** Reasons the student cannot yet graduate (Figma M06). Empty when nothing blocks graduation. */
export const graduationBlockers = (researchCase: ResearchCase): string[] => {
  if (researchCase.status === 'completed') return [];
  const passed = Boolean(researchCase.defense?.outcome?.toLowerCase().startsWith('pass'));
  const blockers: string[] = passed ? [] : [DEFENSE_TEXT.blockers.defense];
  return [...blockers, DEFENSE_TEXT.blockers.corrections, DEFENSE_TEXT.blockers.completion, DEFENSE_TEXT.blockers.graduation];
};
