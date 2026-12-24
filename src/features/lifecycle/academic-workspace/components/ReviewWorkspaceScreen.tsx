import { useState } from 'react';
import { Link } from 'react-router-dom';
import { REVIEW_STATUS_LABELS, ReviewStatusBadge, SUPERVISOR_ROLE_LABELS, ThesisFilePicker, useFileDownload } from '@/shared/components/lifecycle';
import { Button, Card, CardHeader, ConfirmDialog, ConflictDialog, PageHeader, Panel, QueryView, SkeletonDetail, Textarea } from '@/shared/components/ui';
import { Icon } from '@/shared/components/icons';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { ReviewStatus, StoredFile } from '@/shared/types/lifecycle';
import { formatDate, formatDateTime, formatFileSize } from '@/shared/utils/format';
import { attentionForDue, versionLabel } from '@/shared/utils/lifecycle';
import { academicNow, saveReviewDraft, submitThesisDecision } from '@/features/lifecycle/academic-workspace/api/academicApi';
import { COMMON, REVIEW_TEXT } from '@/features/lifecycle/academic-workspace/content';
import { useThesisReview } from '@/features/lifecycle/academic-workspace/hooks';
import type { AcademicLinks, LinksProps, ThesisReviewContext } from '@/features/lifecycle/academic-workspace/types';
import { DueBadge } from './work';

const TEXT = REVIEW_TEXT;
type Decision = Exclude<ReviewStatus, 'pending'>;

function DecisionPanel({ context }: { context: ThesisReviewContext }) {
  const { review, version, researchCase, committee } = context;
  const user = useCurrentUser();
  const toast = useToast();
  const decide = useMutation(submitThesisDecision);
  const saveDraft = useMutation(saveReviewDraft);
  const { conflict, capture, clear } = useConflict();
  const [comment, setComment] = useState(review.comment ?? '');
  const [attachment, setAttachment] = useState<StoredFile | null>(null);
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState<Decision | null>(null);
  const [lastDecision, setLastDecision] = useState<Decision>('approved');
  const label = versionLabel(version);
  const decidedCount = committee.filter((item) => item.status !== 'pending').length;

  const send = async (decision: Decision, expectedVersion: number) => {
    setLastDecision(decision);
    try {
      await decide.mutate(user, review.id, { decision, comment, attachment }, expectedVersion);
      toast.success(decision === 'approved' ? TEXT.approved(label) : TEXT.returned(label));
      setConfirming(null);
      clear();
    } catch (caught) {
      setConfirming(null);
      if (!capture(caught)) toast.error(COMMON.failed, caught instanceof Error ? caught.message : undefined);
    }
  };

  const onSaveDraft = async () => {
    try {
      await saveDraft.mutate(user, review.id, comment);
      toast.success(TEXT.draftSaved);
    } catch (caught) {
      if (!capture(caught)) toast.error(COMMON.failed, caught instanceof Error ? caught.message : undefined);
    }
  };

  const onReturn = () => {
    if (!comment.trim()) {
      setError(TEXT.commentsRequired);
      return;
    }
    setError(undefined);
    setConfirming('changes_requested');
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <CardHeader className="mb-0" title={TEXT.decision} description={TEXT.decisionText(label)} />
      <Textarea label={TEXT.comments} hint={TEXT.commentsHint} rows={5} placeholder={TEXT.commentsPlaceholder} value={comment} onChange={(event) => setComment(event.target.value)} error={error} />
      <ThesisFilePicker label={TEXT.attachment} value={attachment} onChange={setAttachment} />
      <Panel tone="info" size="sm">
        {TEXT.explain}
      </Panel>
      <p className="type-caption text-fg-muted">{TEXT.committeeNote(decidedCount, committee.length)}</p>
      <Button variant="ghost" onClick={() => void onSaveDraft()} loading={saveDraft.pending} disabled={decide.pending}>
        {TEXT.saveDraft}
      </Button>
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <Button variant="secondary" onClick={onReturn} disabled={decide.pending} fullWidth>
          {TEXT.return}
        </Button>
        <Button onClick={() => setConfirming('approved')} disabled={decide.pending} fullWidth>
          {TEXT.approve}
        </Button>
      </div>

      <ConfirmDialog
        open={confirming === 'approved'}
        onClose={() => setConfirming(null)}
        onConfirm={() => void send('approved', review.version)}
        tone="success"
        title={TEXT.confirmApprove.title(label)}
        description={TEXT.confirmApprove.description(researchCase.studentName, label)}
        summary={TEXT.confirmApprove.summary(researchCase.id, label)}
        confirmLabel={TEXT.approve}
        cancelLabel={TEXT.cancel}
        pending={decide.pending}
      />
      <ConfirmDialog
        open={confirming === 'changes_requested'}
        onClose={() => setConfirming(null)}
        onConfirm={() => void send('changes_requested', review.version)}
        tone="danger"
        title={TEXT.confirmReturn.title}
        description={TEXT.confirmReturn.description}
        confirmLabel={TEXT.confirmReturn.submit}
        confirmVariant="danger"
        cancelLabel={TEXT.cancel}
        pending={decide.pending}
      />
      <ConflictDialog
        conflict={conflict}
        onReview={clear}
        onRetry={() => void send(lastDecision, review.version)}
        retrying={decide.pending}
        text={COMMON.conflict}
      />
    </Card>
  );
}

function CommitteeDecisions({ context }: { context: ThesisReviewContext }) {
  const user = useCurrentUser();
  return (
    <Card padding="lg">
      <CardHeader title={TEXT.committee} />
      <ul className="flex flex-col gap-4">
        {context.committee.map((item) => (
          <li key={item.id} className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="type-body-medium text-fg">
                {item.reviewerName}
                {item.reviewerId === user.id && <span className="type-label text-fg-muted">{` (${TEXT.you})`}</span>}
              </span>
              <ReviewStatusBadge status={item.status} size="sm" />
            </div>
            <span className="type-label text-fg-muted">{`${SUPERVISOR_ROLE_LABELS[item.reviewerRole]}${item.decidedAt ? ` · ${formatDateTime(item.decidedAt)}` : ''}`}</span>
            {item.status !== 'pending' && <span className="type-caption text-fg">{item.comment ? `“${item.comment}”` : TEXT.noComment}</span>}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Workspace({ context, links }: { context: ThesisReviewContext; links: AcademicLinks }) {
  const download = useFileDownload();
  const user = useCurrentUser();
  const { review, version, researchCase, previous } = context;
  const label = versionLabel(version);
  const mine = review.reviewerId === user.id;
  const open = mine && review.status === 'pending' && version.status === 'internal_review' && researchCase.status === 'active';
  const previousDecision = previous?.reviews.find((item) => item.status !== 'pending');
  const attention = review.status === 'pending' ? attentionForDue(review.dueAt, academicNow()) : 'normal';

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[{ label: COMMON.reviews, to: links.reviews }, { label: researchCase.studentName, to: links.case(researchCase.studentId, researchCase.id) }, { label }]}
        title={TEXT.title(label)}
        description={TEXT.subtitle(researchCase.studentName, researchCase.id, formatDate(version.submittedAt))}
        actions={review.status === 'pending' ? <DueBadge attention={attention} dueAt={review.dueAt} /> : <ReviewStatusBadge status={review.status} />}
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card padding="lg" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="type-body-medium text-fg">{version.file.name}</p>
            <p className="type-caption text-fg-muted">{TEXT.fileMeta(formatFileSize(version.file.sizeBytes))}</p>
          </div>
          <div className="flex min-h-96 flex-col items-center justify-center gap-2 rounded-md border border-border bg-surface-muted p-6 text-center">
            <Icon name="file" size="lg" className="text-fg-subtle" />
            <p className="type-section text-fg-muted">{TEXT.reader}</p>
            <p className="max-w-xs type-caption text-fg-muted">{TEXT.readerHint}</p>
          </div>
          <div>
            <Button variant="secondary" leftIcon="download" onClick={() => download(version.file)}>
              {TEXT.download}
            </Button>
          </div>
        </Card>
        <div className="flex flex-col gap-4">
          {open ? (
            <DecisionPanel key={review.id} context={context} />
          ) : mine && review.status !== 'pending' ? (
            <Panel tone={review.status === 'approved' ? 'success' : 'warning'} title={TEXT.decidedTitle} className="items-start sm:flex-col sm:items-start">
              {TEXT.decidedText(REVIEW_STATUS_LABELS[review.status], review.decidedAt ? formatDateTime(review.decidedAt) : '')}
            </Panel>
          ) : mine ? (
            <Panel tone="neutral" title={TEXT.closedTitle}>
              {TEXT.closedText}
            </Panel>
          ) : (
            <Panel tone="info" title={TEXT.readOnlyTitle}>
              {TEXT.readOnlyText(review.reviewerName)}
            </Panel>
          )}
          <CommitteeDecisions context={context} />
        </div>
      </div>
      <Panel size="sm">
        {previous && previousDecision ? (
          <span>
            {TEXT.previous(versionLabel(previous.version), REVIEW_STATUS_LABELS[previousDecision.status], previousDecision.decidedAt ? formatDate(previousDecision.decidedAt) : '')}
            {' · '}
            <Link to={links.case(researchCase.studentId, researchCase.id)} className="text-primary hover:underline">
              {TEXT.openHistory} →
            </Link>
          </span>
        ) : (
          TEXT.noPrevious
        )}
      </Panel>
    </div>
  );
}

export interface ReviewWorkspaceScreenProps extends LinksProps {
  reviewId: string;
}

/** Document reader, committee context and Approve/Return decision against one exact version (Figma AI06). */
export function ReviewWorkspaceScreen({ reviewId, links }: ReviewWorkspaceScreenProps) {
  const query = useThesisReview(reviewId);
  return (
    <QueryView query={query} loading={<SkeletonDetail />}>
      {(context) => <Workspace context={context} links={links} />}
    </QueryView>
  );
}
