import { Link } from 'react-router-dom';
import { VersionStatusBadge } from '@/shared/components/lifecycle';
import { buttonClasses, Card, EmptyState, Panel, StatusBadge } from '@/shared/components/ui';
import type { ThesisVersion } from '@/shared/types/lifecycle';
import { formatDate, formatFileSize } from '@/shared/utils/format';
import { currentVersion, versionLabel } from '@/shared/utils/lifecycle';
import { staggerStyle } from '@/shared/utils/stagger';
import { SUBMISSIONS_TEXT } from '@/features/lifecycle/students/content';
import type { CaseScreenProps, StudentCaseDetail } from '@/features/lifecycle/students/types';
import { CaseFrame } from './CaseFrame';
import { respondedCount, reviewsFor } from './insights';

const TEXT = SUBMISSIONS_TEXT;

const cycleSummary = (detail: StudentCaseDetail, version: ThesisVersion): string => {
  if (version.status === 'internal_review') {
    const reviews = reviewsFor(detail.reviews, version.id);
    return TEXT.cycle.internal_review(respondedCount(reviews), reviews.length);
  }
  if (version.status === 'changes_requested') {
    const returnedBy = reviewsFor(detail.reviews, version.id).find((review) => review.status === 'changes_requested');
    return returnedBy ? `${TEXT.cycle.changes_requested} by ${returnedBy.reviewerName}` : TEXT.cycle.changes_requested;
  }
  return TEXT.cycle[version.status];
};

/** Immutable thesis versions and their review cycles (Figma S07). */
export function SubmissionsScreen({ caseId, links }: CaseScreenProps) {
  return (
    <CaseFrame
      caseId={caseId}
      links={links}
      tab="submissions"
      description={() => TEXT.description}
      actions={(detail) =>
        detail.submissionBlocker ? undefined : (
          <Link to={links.newSubmission(caseId)} className={buttonClasses({ size: 'sm' })}>
            {TEXT.newSubmission}
          </Link>
        )
      }
    >
      {(detail) => {
        const versions = [...detail.researchCase.versions].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
        const latest = currentVersion(detail.researchCase);
        return (
          <div className="flex flex-col gap-6">
            <Panel tone="info" title={TEXT.workingTitle} size="sm">
              {TEXT.workingText}
            </Panel>
            {versions.length === 0 ? (
              <EmptyState icon="file" title={TEXT.emptyTitle} description={TEXT.emptyText} />
            ) : (
              <ol className="stagger flex flex-col gap-4">
                {versions.map((version, index) => (
                  <li key={version.id} style={staggerStyle(index)}>
                    <Card padding="lg" className="grid grid-cols-1 gap-4 md:grid-cols-[12rem_minmax(0,1fr)_auto] md:items-center">
                      <div className="flex flex-col items-start gap-2">
                        <p className="type-card-heading text-fg">{versionLabel(version)}</p>
                        <StatusBadge tone="neutral" size="sm">
                          {version.id === latest?.id ? TEXT.current : TEXT.immutable}
                        </StatusBadge>
                      </div>
                      <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="type-label text-fg-muted">{`${formatDate(version.submittedAt)} · ${formatFileSize(version.file.sizeBytes)}`}</span>
                          <VersionStatusBadge status={version.status} size="sm" />
                        </div>
                        <p className="type-body text-fg">{cycleSummary(detail, version)}</p>
                      </div>
                      <Link to={links.submission(caseId, version.id)} className={buttonClasses({ variant: 'secondary' })}>
                        {TEXT.view}
                      </Link>
                    </Card>
                  </li>
                ))}
              </ol>
            )}
            <Panel size="sm">{TEXT.note}</Panel>
          </div>
        );
      }}
    </CaseFrame>
  );
}
