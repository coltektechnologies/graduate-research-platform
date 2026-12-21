import { useState } from 'react';
import { CLEARANCE_STATUS_LABELS, ClearanceStatusBadge, REVIEW_STATUS_LABELS, ReviewStatusBadge, SUPERVISOR_ROLE_LABELS } from '@/shared/components/lifecycle';
import { Button, Card, CardHeader, ConfirmDialog, ConflictDialog, EmptyState, PageHeader, Panel, QueryView, SkeletonDetail, Textarea } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { DepartmentClearance } from '@/shared/types/lifecycle';
import { formatDate, formatDateTime } from '@/shared/utils/format';
import { caseTitle, versionLabel } from '@/shared/utils/lifecycle';
import { submitClearanceDecision } from '@/features/lifecycle/academic-workspace/api/academicApi';
import { CLEARANCE_TEXT, COMMON } from '@/features/lifecycle/academic-workspace/content';
import { useClearance } from '@/features/lifecycle/academic-workspace/hooks';
import type { ClearanceContext, LinksProps } from '@/features/lifecycle/academic-workspace/types';

const TEXT = CLEARANCE_TEXT;
type Outcome = 'cleared' | 'returned';

function DecisionForm({ clearance, caseId }: { clearance: DepartmentClearance; caseId: string }) {
  const user = useCurrentUser();
  const toast = useToast();
  const decide = useMutation(submitClearanceDecision);
  const { conflict, capture, clear } = useConflict();
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState<Outcome | null>(null);
  const [lastOutcome, setLastOutcome] = useState<Outcome>('cleared');

  const send = async (outcome: Outcome, expectedVersion: number) => {
    setLastOutcome(outcome);
    try {
      await decide.mutate(user, clearance.id, outcome, remarks, expectedVersion);
      toast.success(outcome === 'cleared' ? TEXT.cleared : TEXT.returnedToast);
      setConfirming(null);
      clear();
    } catch (caught) {
      setConfirming(null);
      if (!capture(caught)) toast.error(COMMON.failed, caught instanceof Error ? caught.message : undefined);
    }
  };

  const request = (outcome: Outcome) => {
    if (outcome === 'returned' && !remarks.trim()) {
      setError(TEXT.remarksRequired);
      return;
    }
    setError(undefined);
    setConfirming(outcome);
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <CardHeader className="mb-0" title={TEXT.remarks} description={TEXT.remarksHint} />
      <Textarea aria-label={TEXT.remarks} rows={3} placeholder={TEXT.remarksPlaceholder} value={remarks} onChange={(event) => setRemarks(event.target.value)} error={error} />
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={() => request('returned')} disabled={decide.pending}>
          {TEXT.return}
        </Button>
        <Button onClick={() => request('cleared')} disabled={decide.pending}>
          {TEXT.clear}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming !== null}
        onClose={() => setConfirming(null)}
        onConfirm={() => confirming && void send(confirming, clearance.version)}
        tone={confirming === 'cleared' ? 'success' : 'warning'}
        title={confirming === 'cleared' ? TEXT.confirmClear.title : TEXT.confirmReturn.title}
        description={confirming === 'cleared' ? TEXT.confirmClear.description : TEXT.confirmReturn.description}
        summary={caseId}
        confirmLabel={confirming === 'cleared' ? TEXT.clear : TEXT.return}
        confirmVariant={confirming === 'cleared' ? 'primary' : 'danger'}
        pending={decide.pending}
      />
      <ConflictDialog text={COMMON.conflict} conflict={conflict} onReview={clear} onRetry={() => void send(lastOutcome, clearance.version)} retrying={decide.pending} />
    </Card>
  );
}

function ClearanceView({ context, links }: { context: ClearanceContext } & LinksProps) {
  const { researchCase, clearance, history, version, committee, canDecide } = context;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[
          { label: COMMON.students, to: links.students },
          { label: researchCase.studentName, to: links.case(researchCase.studentId, researchCase.id) },
          { label: TEXT.title },
        ]}
        title={TEXT.title}
        description={TEXT.description}
        actions={clearance ? <ClearanceStatusBadge status={clearance.status} /> : undefined}
      />
      {!clearance ? (
        <EmptyState icon="clipboardCheck" title={TEXT.noneTitle} description={TEXT.noneText} />
      ) : (
        <>
          <Card padding="lg" className="flex flex-col gap-2">
            <p className="type-label text-fg-muted uppercase">{TEXT.request}</p>
            <h2 className="type-section text-fg">{caseTitle(researchCase)}</h2>
            <p className="type-body text-fg-muted">{`${researchCase.studentName} · ${researchCase.programme} · ${researchCase.id}`}</p>
            <p className="type-caption text-fg-muted">{TEXT.requested(version ? versionLabel(version) : '—', formatDateTime(clearance.requestedAt))}</p>
          </Card>
          <Card padding="lg">
            <CardHeader title={TEXT.committee} />
            {committee.length === 0 ? (
              <p className="type-body text-fg-muted">{TEXT.committeeEmpty}</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {committee.map((review) => (
                  <li key={review.id} className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="type-body-medium text-fg">{`${review.reviewerName} · ${SUPERVISOR_ROLE_LABELS[review.reviewerRole]}`}</span>
                      <ReviewStatusBadge status={review.status} label={REVIEW_STATUS_LABELS[review.status]} size="sm" />
                    </div>
                    {review.comment && <span className="type-caption text-fg-muted">“{review.comment}”</span>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          {canDecide ? (
            <DecisionForm key={clearance.id} clearance={clearance} caseId={researchCase.id} />
          ) : clearance.status === 'pending' ? (
            <Panel size="sm">{TEXT.readOnly}</Panel>
          ) : (
            <Panel tone={clearance.status === 'cleared' ? 'success' : 'warning'} title={TEXT.decidedTitle}>
              {TEXT.historyLine(CLEARANCE_STATUS_LABELS[clearance.status], clearance.decidedBy, clearance.decidedAt ? formatDate(clearance.decidedAt) : null)}
              {clearance.remarks && ` · “${clearance.remarks}”`}
            </Panel>
          )}
          {history.length > 1 && (
            <Card padding="lg">
              <CardHeader title={TEXT.history} />
              <ul className="flex flex-col gap-3">
                {history.map((item) => (
                  <li key={item.id} className="flex flex-col gap-0.5">
                    <span className="type-body text-fg">{TEXT.historyLine(CLEARANCE_STATUS_LABELS[item.status], item.decidedBy, item.decidedAt ? formatDate(item.decidedAt) : formatDate(item.requestedAt))}</span>
                    {item.remarks && <span className="type-caption text-fg-muted">“{item.remarks}”</span>}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

export interface ClearanceScreenProps extends LinksProps {
  caseId: string;
}

/** Head of Department clearance of a committee-cleared final thesis, with remarks and history. */
export function ClearanceScreen({ caseId, links }: ClearanceScreenProps) {
  const query = useClearance(caseId);
  return (
    <QueryView query={query} loading={<SkeletonDetail />}>
      {(context) => <ClearanceView context={context} links={links} />}
    </QueryView>
  );
}
