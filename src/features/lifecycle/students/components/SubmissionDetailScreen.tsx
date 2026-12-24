import { useState } from 'react';
import { Link } from 'react-router-dom';
import { REVIEW_STATUS_LABELS, ReviewStatusBadge, SUPERVISOR_ROLE_LABELS, VersionStatusBadge, useFileDownload } from '@/shared/components/lifecycle';
import { Button, Card, CardHeader, ConfirmDialog, EmptyState, Panel, StatusBadge } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { ThesisVersion } from '@/shared/types/lifecycle';
import { submitToGraduateSchool } from '@/features/lifecycle/students/api/studentApi';
import { formatDate, formatDateTime, formatFileSize } from '@/shared/utils/format';
import { versionLabel } from '@/shared/utils/lifecycle';
import { staggerStyle } from '@/shared/utils/stagger';
import { SUBMISSION_DETAIL_TEXT } from '@/features/lifecycle/students/content';
import type { CaseScreenProps } from '@/features/lifecycle/students/types';
import { CaseFrame } from './CaseFrame';
import { reviewsFor } from './insights';

const TEXT = SUBMISSION_DETAIL_TEXT;

const GS_TONE: Record<string, 'info' | 'success' | 'warning'> = {
  received: 'info',
  flagged: 'warning',
  validated: 'success',
  returned: 'warning',
  dispatched: 'success',
};

/** Hand-off of a cleared final thesis to the Graduate School, then its processing status. */
function GraduateSchoolHandoff({ caseId, version }: { caseId: string; version: ThesisVersion }) {
  const user = useCurrentUser();
  const toast = useToast();
  const handoff = useMutation(submitToGraduateSchool);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const GS = TEXT.graduateSchool;
  const receipt = version.graduateSchool;
  const ready = version.kind === 'final' && version.status === 'approved' && Boolean(version.submissionId) && receipt === null;

  if (!receipt && !ready) return null;

  if (receipt) {
    return (
      <Card padding="lg" className="flex flex-col gap-3">
        <CardHeader className="mb-0" title={GS.title} />
        <StatusBadge tone={GS_TONE[receipt.status] ?? 'info'}>{GS.status[receipt.status] ?? receipt.status}</StatusBadge>
        <p className="type-caption text-fg-muted">
          {GS.receivedOn(formatDate(receipt.receivedAt))}
          {receipt.dueAt ? ` · ${GS.dueBy(formatDate(receipt.dueAt))}` : ''}
        </p>
        {receipt.returnReason && <p className="type-body text-fg">{GS.returnReason(receipt.returnReason)}</p>}
        {receipt.status === 'returned' && (
          <Panel tone="warning" size="sm">
            {GS.returnedNext}
          </Panel>
        )}
      </Card>
    );
  }

  const submit = async () => {
    if (!version.submissionId) return;
    try {
      await handoff.mutate(user, caseId, version.submissionId);
      toast.success(GS.submitted);
    } catch (caught) {
      toast.error(GS.submit, caught instanceof Error ? caught.message : undefined);
    } finally {
      setConfirmOpen(false);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-1">
        <h2 className="type-section text-fg">{GS.title}</h2>
        <p className="type-body text-fg-muted">{GS.readyText}</p>
      </div>
      <Button onClick={() => setConfirmOpen(true)} loading={handoff.pending}>
        {GS.submit}
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void submit()}
        pending={handoff.pending}
        tone="warning"
        title={GS.confirmTitle}
        description={GS.confirmText}
        summary={`${versionLabel(version)} · ${version.file.name}`}
        confirmLabel={GS.submit}
      />
    </Card>
  );
}

export interface SubmissionDetailScreenProps extends CaseScreenProps {
  submissionId: string;
}

/** One immutable submitted version with its committee review state (Figma S08). */
export function SubmissionDetailScreen({ caseId, submissionId, links }: SubmissionDetailScreenProps) {
  const download = useFileDownload();
  return (
    <CaseFrame
      caseId={caseId}
      links={links}
      tab="submissions"
      title={({ researchCase }) => {
        const version = researchCase.versions.find((item) => item.id === submissionId);
        return version ? versionLabel(version) : TEXT.notFound;
      }}
      description={({ researchCase }) => {
        const version = researchCase.versions.find((item) => item.id === submissionId);
        return version ? TEXT.submittedMeta(formatDate(version.submittedAt)) : undefined;
      }}
      actions={({ researchCase }) => {
        const version = researchCase.versions.find((item) => item.id === submissionId);
        return version ? <VersionStatusBadge status={version.status} /> : undefined;
      }}
    >
      {(detail) => {
        const version = detail.researchCase.versions.find((item) => item.id === submissionId);
        if (!version) return <EmptyState icon="file" title={TEXT.notFound} />;
        const reviews = reviewsFor(detail.reviews, version.id);
        const decided = reviews.filter((review) => review.status !== 'pending').sort((a, b) => (b.decidedAt ?? '').localeCompare(a.decidedAt ?? ''));
        const latest = decided[0];
        const answers = version.answersCycleId ? detail.cycles.find((cycle) => cycle.id === version.answersCycleId) : undefined;
        const label = versionLabel(version);

        return (
          <div className="flex flex-col gap-6">
            <Card padding="lg" className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <span aria-hidden="true" className="size-12 shrink-0 rounded-sm bg-surface-muted" />
                <div className="flex flex-col gap-1">
                  <p className="type-body-medium text-fg">{version.file.name}</p>
                  <p className="type-label text-fg-muted">{TEXT.fileMeta(formatFileSize(version.file.sizeBytes), formatDateTime(version.submittedAt))}</p>
                  <p className="type-caption text-fg-muted">{TEXT.locked}</p>
                  {answers && <StatusBadge tone="info" size="sm">{TEXT.answersCycle(answers.number)}</StatusBadge>}
                </div>
              </div>
              <Button variant="secondary" leftIcon="download" onClick={() => download(version.file)}>
                {TEXT.download}
              </Button>
            </Card>

            <GraduateSchoolHandoff caseId={caseId} version={version} />

            <section className="flex flex-col gap-3">
              <h2 className="type-section text-fg">{TEXT.reviewTitle}</h2>
              <ol className="stagger flex flex-col gap-3">
                {reviews.map((review, index) => (
                  <li key={review.id} style={staggerStyle(index)}>
                    <Link to={links.review(review.id)} className="block rounded-md focus-visible:outline-primary">
                      <Card padding="md" interactive className="grid grid-cols-1 gap-2 md:grid-cols-[minmax(0,1.4fr)_10rem_minmax(0,1fr)] md:items-center">
                        <div className="flex flex-col">
                          <span className="type-body-medium text-fg">{review.reviewerName}</span>
                          <span className="type-label text-fg-muted">{SUPERVISOR_ROLE_LABELS[review.reviewerRole]}</span>
                        </div>
                        <ReviewStatusBadge status={review.status} />
                        <span className="type-label text-fg-muted">{review.decidedAt ? formatDateTime(review.decidedAt) : TEXT.due(formatDate(review.dueAt))}</span>
                      </Card>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>

            <Card padding="lg" className="flex flex-col gap-3">
              <CardHeader className="mb-0" title={TEXT.latestOutcome} />
              {latest ? (
                <>
                  <ReviewStatusBadge status={latest.status} label={TEXT.outcomeBy(REVIEW_STATUS_LABELS[latest.status], SUPERVISOR_ROLE_LABELS[latest.reviewerRole])} />
                  {latest.comment && <blockquote className="type-body text-fg">“{latest.comment}”</blockquote>}
                </>
              ) : (
                <p className="type-body text-fg-muted">{TEXT.noOutcome}</p>
              )}
              <p className="type-caption text-fg-muted">{TEXT.commentsNote(label)}</p>
            </Card>
          </div>
        );
      }}
    </CaseFrame>
  );
}
