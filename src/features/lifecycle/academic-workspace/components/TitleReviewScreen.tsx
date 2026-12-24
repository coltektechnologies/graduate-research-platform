import { useState } from 'react';
import { TITLE_STATUS_LABELS, TitleStatusBadge } from '@/shared/components/lifecycle';
import { Button, Card, CardHeader, ConfirmDialog, ConflictDialog, PageHeader, Panel, QueryView, SkeletonDetail, Textarea } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { ReviewStatus } from '@/shared/types/lifecycle';
import { formatDate } from '@/shared/utils/format';
import { approvedTitle } from '@/shared/utils/lifecycle';
import { commentOnTitleProposal, submitTitleDecision } from '@/features/lifecycle/academic-workspace/api/academicApi';
import { COMMON, TITLE_REVIEW_TEXT } from '@/features/lifecycle/academic-workspace/content';
import { useTitleReview } from '@/features/lifecycle/academic-workspace/hooks';
import type { LinksProps, TitleReviewContext } from '@/features/lifecycle/academic-workspace/types';

const TEXT = TITLE_REVIEW_TEXT;
type Decision = Exclude<ReviewStatus, 'pending'>;

function DecisionForm({ context }: { context: TitleReviewContext & { review: NonNullable<TitleReviewContext['review']> } }) {
  const { review } = context;
  const user = useCurrentUser();
  const toast = useToast();
  const decide = useMutation(submitTitleDecision);
  const addComment = useMutation(commentOnTitleProposal);
  const canComment = context.entry.status !== 'amendment_requested';
  const { conflict, capture, clear } = useConflict();
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState<Decision | null>(null);
  const [lastDecision, setLastDecision] = useState<Decision>('approved');

  const send = async (decision: Decision, version: number) => {
    setLastDecision(decision);
    try {
      await decide.mutate(user, review.id, decision, comment.trim(), version);
      toast.success(decision === 'approved' ? TEXT.approved : TEXT.returned);
      setConfirming(null);
      clear();
    } catch (caught) {
      setConfirming(null);
      if (!capture(caught)) toast.error(COMMON.failed, caught instanceof Error ? caught.message : undefined);
    }
  };

  const onComment = async () => {
    if (!comment.trim()) {
      setError(TEXT.commentEmpty);
      return;
    }
    setError(undefined);
    try {
      await addComment.mutate(user, context.researchCase.id, comment);
      setComment('');
      toast.success(TEXT.commentAdded);
    } catch (caught) {
      if (!capture(caught)) toast.error(COMMON.failed, caught instanceof Error ? caught.message : undefined);
    }
  };

  const onRequestChanges = () => {
    if (!comment.trim()) {
      setError(TEXT.commentRequired);
      return;
    }
    setError(undefined);
    setConfirming('changes_requested');
  };

  return (
    <>
      <Card padding="lg" className="flex flex-col gap-3">
        <CardHeader className="mb-0" title={TEXT.comment} description={TEXT.commentHint} />
        <Textarea aria-label={TEXT.comment} rows={3} placeholder={TEXT.commentPlaceholder} value={comment} onChange={(event) => setComment(event.target.value)} error={error} />
      </Card>
      <Panel tone="info" title={TEXT.historyTitle} size="sm">
        {TEXT.historyText}
      </Panel>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {canComment && (
          <Button variant="ghost" onClick={() => void onComment()} loading={addComment.pending} disabled={decide.pending}>
            {TEXT.addComment}
          </Button>
        )}
        <Button variant="secondary" onClick={onRequestChanges} disabled={decide.pending}>
          {TEXT.requestChanges}
        </Button>
        <Button onClick={() => setConfirming('approved')} disabled={decide.pending}>
          {TEXT.approve}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming !== null}
        onClose={() => setConfirming(null)}
        onConfirm={() => confirming && void send(confirming, review.version)}
        tone={confirming === 'approved' ? 'success' : 'warning'}
        title={confirming === 'approved' ? TEXT.confirmApprove.title : TEXT.requestChanges}
        description={confirming === 'approved' ? TEXT.confirmApprove.description : comment.trim()}
        summary={context.entry.title}
        confirmLabel={confirming === 'approved' ? TEXT.approve : TEXT.requestChanges}
        pending={decide.pending}
      />
      <ConflictDialog text={COMMON.conflict} conflict={conflict} onReview={clear} onRetry={() => void send(lastDecision, review.version)} retrying={decide.pending} />
    </>
  );
}

export interface TitleReviewScreenProps extends LinksProps {
  caseId: string;
}

/** Approve or return a proposed title or amendment, preserving history (Figma AI04). */
export function TitleReviewScreen({ caseId, links }: TitleReviewScreenProps) {
  const query = useTitleReview(caseId);

  return (
    <QueryView query={query} loading={<SkeletonDetail />}>
      {(context) => {
        const { researchCase, entry, review } = context;
        const approved = approvedTitle(researchCase);
        const amendment = entry.status === 'amendment_requested';
        return (
          <div className="flex flex-col gap-6">
            <PageHeader
              breadcrumbs={[
                { label: COMMON.students, to: links.students },
                { label: researchCase.studentName, to: links.case(researchCase.studentId, researchCase.id) },
                { label: TEXT.crumb },
              ]}
              title={TEXT.title}
              description={TEXT.subtitle(researchCase.programme, formatDate(entry.at))}
              actions={<TitleStatusBadge status={entry.status} />}
            />
            <Card padding="lg" className="flex flex-col gap-3">
              <p className="type-label text-fg-muted uppercase">{amendment ? TEXT.amendment : TEXT.proposed}</p>
              <h2 className="type-section text-fg">{entry.title}</h2>
              {amendment && approved && <p className="type-body text-fg-muted">{TEXT.currentApproved(approved.title)}</p>}
              {entry.note && <p className="type-body text-fg-muted">{TEXT.studentNote(entry.note)}</p>}
              <p className="type-caption text-fg-muted">{TEXT.submittedMeta(formatDate(entry.at))}</p>
            </Card>
            {review ? (
              <DecisionForm key={review.id} context={{ ...context, review }} />
            ) : entry.decidedBy && entry.decidedAt ? (
              <Panel tone={entry.status === 'approved' ? 'success' : 'warning'} title={TEXT.decidedTitle}>
                {TEXT.decided(TITLE_STATUS_LABELS[entry.status], entry.decidedBy, formatDate(entry.decidedAt))}
                {entry.comment && ` · “${entry.comment}”`}
              </Panel>
            ) : (
              <Panel size="sm">{TEXT.readOnly}</Panel>
            )}
          </div>
        );
      }}
    </QueryView>
  );
}
