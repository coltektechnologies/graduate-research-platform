import { AttentionBadge, dueLabel } from '@/shared/components/lifecycle';
import type { Attention } from '@/shared/types/lifecycle';
import { daysBetween } from '@/shared/utils/lifecycle';
import { academicNow } from '@/features/lifecycle/academic-workspace/api/academicApi';
import { COMMON } from '@/features/lifecycle/academic-workspace/content';
import type { WorkKind } from '@/features/lifecycle/academic-workspace/types';

const labelFor = (attention: Attention, days: number | null, kind: WorkKind): string | undefined => {
  if (attention === 'overdue') return COMMON.due.overdue;
  if (attention === 'action_required') return COMMON.due[kind];
  if (days !== null && days >= 0) return dueLabel(days);
  return undefined;
};

/** Attention badge worded around the deadline, e.g. "Due tomorrow", "Overdue", "Approval requested". */
export function DueBadge({ attention, dueAt, kind = 'thesis' }: { attention: Attention; dueAt: string | null; kind?: WorkKind }) {
  const days = dueAt ? daysBetween(academicNow(), dueAt) : null;
  return <AttentionBadge status={attention} label={labelFor(attention, days, kind)} size="sm" />;
}
