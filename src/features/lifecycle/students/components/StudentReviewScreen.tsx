import { Link } from 'react-router-dom';
import { CORRECTION_STATUS_LABELS, REVIEW_STATUS_LABELS, ReviewStatusBadge, SUPERVISOR_ROLE_LABELS, useFileDownload } from '@/shared/components/lifecycle';
import { Button, buttonClasses, Card, CardHeader, PageHeader, Panel, QueryView, SkeletonDetail } from '@/shared/components/ui';
import { formatDate, formatDateTime, formatFileSize } from '@/shared/utils/format';
import { versionLabel } from '@/shared/utils/lifecycle';
import { REVIEW_TEXT, REVIEWS_TEXT } from '@/features/lifecycle/students/content';
import { useMyReview } from '@/features/lifecycle/students/hooks';
import type { LinksProps } from '@/features/lifecycle/students/types';

const TEXT = REVIEW_TEXT;

export interface StudentReviewScreenProps extends LinksProps {
  reviewId: string;
}

/** One reviewer's decision on an exact thesis version (Figma S12). */
export function StudentReviewScreen({ reviewId, links }: StudentReviewScreenProps) {
  const download = useFileDownload();
  const query = useMyReview(reviewId);

  return (
    <QueryView query={query} loading={<SkeletonDetail />}>
      {({ review, version, cycle, caseId }) => {
        const label = versionLabel(version);
        const role = SUPERVISOR_ROLE_LABELS[review.reviewerRole];
        const decided = review.status !== 'pending';
        return (
          <div className="flex flex-col gap-6">
            <PageHeader
              breadcrumbs={[{ label: REVIEWS_TEXT.title, to: links.reviews }, { label }]}
              title={TEXT.title}
              description={TEXT.subtitle(label, role)}
              actions={<ReviewStatusBadge status={review.status} />}
            />

            <Card padding="lg" className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-col gap-1">
                <p className="type-section text-fg">{review.reviewerName}</p>
                <p className="type-body text-fg-muted">{`${role} · ${TEXT.internalReview}`}</p>
                <p className="type-caption text-fg-muted">{decided && review.decidedAt ? TEXT.reviewed(label, formatDateTime(review.decidedAt)) : TEXT.pendingSince(label, formatDate(review.dueAt))}</p>
              </div>
              <Link to={links.submission(caseId, version.id)} className={buttonClasses({ variant: 'secondary' })}>
                {TEXT.openVersion}
              </Link>
            </Card>

            {decided ? (
              <Panel tone={review.status === 'approved' ? 'success' : 'warning'} title={TEXT.decision(REVIEW_STATUS_LABELS[review.status])} className="items-start sm:flex-col sm:items-start">
                <div className="flex flex-col gap-4">
                  <p className="type-body text-fg">{review.comment ? `“${review.comment}”` : TEXT.noComment}</p>
                  <p className="type-caption text-fg-muted">{TEXT.nextAction[review.status]}</p>
                </div>
              </Panel>
            ) : (
              <Panel tone="info" title={TEXT.pendingTitle}>
                {TEXT.pendingText}
              </Panel>
            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card padding="lg" className="flex flex-col gap-3">
                <CardHeader className="mb-0" title={TEXT.attachment} />
                {review.attachment ? (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex flex-col">
                      <span className="type-body-medium text-fg">{review.attachment.name}</span>
                      <span className="type-caption text-fg-muted">{`PDF · ${formatFileSize(review.attachment.sizeBytes)}`}</span>
                    </div>
                    <Button variant="secondary" size="sm" leftIcon="download" onClick={() => review.attachment && download(review.attachment)}>
                      {TEXT.download}
                    </Button>
                  </div>
                ) : (
                  <p className="type-body text-fg-muted">{TEXT.noAttachment}</p>
                )}
              </Card>
              <Card padding="lg" className="flex flex-col gap-3">
                <CardHeader className="mb-0" title={TEXT.relatedCycle} />
                {cycle ? (
                  <>
                    <p className="type-body text-fg">{TEXT.cycleLine(cycle.number, CORRECTION_STATUS_LABELS[cycle.status].toLowerCase())}</p>
                    <Link to={links.corrections(caseId)} className="type-body-medium text-primary hover:underline">
                      {TEXT.openCorrections} →
                    </Link>
                  </>
                ) : (
                  <p className="type-body text-fg-muted">{TEXT.noCycle}</p>
                )}
              </Card>
            </div>
          </div>
        );
      }}
    </QueryView>
  );
}
