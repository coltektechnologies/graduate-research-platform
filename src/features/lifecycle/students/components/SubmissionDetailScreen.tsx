import { Link } from 'react-router-dom';
import { downloadStoredFile, REVIEW_STATUS_LABELS, ReviewStatusBadge, SUPERVISOR_ROLE_LABELS, VersionStatusBadge } from '@/shared/components/lifecycle';
import { Button, Card, CardHeader, EmptyState, StatusBadge } from '@/shared/components/ui';
import { formatDate, formatDateTime, formatFileSize } from '@/shared/utils/format';
import { versionLabel } from '@/shared/utils/lifecycle';
import { staggerStyle } from '@/shared/utils/stagger';
import { SUBMISSION_DETAIL_TEXT } from '@/features/lifecycle/students/content';
import type { CaseScreenProps } from '@/features/lifecycle/students/types';
import { CaseFrame } from './CaseFrame';
import { reviewsFor } from './insights';

const TEXT = SUBMISSION_DETAIL_TEXT;

export interface SubmissionDetailScreenProps extends CaseScreenProps {
  submissionId: string;
}

/** One immutable submitted version with its committee review state (Figma S08). */
export function SubmissionDetailScreen({ caseId, submissionId, links }: SubmissionDetailScreenProps) {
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
              <Button variant="secondary" leftIcon="download" onClick={() => downloadStoredFile(version.file)}>
                {TEXT.download}
              </Button>
            </Card>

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
