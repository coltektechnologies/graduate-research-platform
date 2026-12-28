import { Link } from 'react-router-dom';
import {
  CLEARANCE_STATUS_LABELS,
  ClearanceStatusBadge,
  CORRECTION_STATUS_LABELS,
  CorrectionStatusBadge,
  StageBadge,
  SUPERVISOR_ROLE_LABELS,
  VersionStatusBadge,
} from '@/shared/components/lifecycle';
import { buttonClasses, Card, CardHeader, PageHeader, QueryView, SkeletonDetail, StatusBadge } from '@/shared/components/ui';
import { useCurrentUser } from '@/shared/hooks/useSession';
import type { Review, ThesisVersion } from '@/shared/types/lifecycle';
import { cn } from '@/shared/utils/cn';
import { formatDate, formatShortDate, formatTime } from '@/shared/utils/format';
import { approvedTitle, caseTitle, latestTitle, versionLabel } from '@/shared/utils/lifecycle';
import { CASE_TEXT, COMMON, ROLE_LABELS } from '@/features/lifecycle/academic-workspace/content';
import { useAcademicCase } from '@/features/lifecycle/academic-workspace/hooks';
import type { AcademicCaseDetail, AcademicLinks, LinksProps } from '@/features/lifecycle/academic-workspace/types';
import { FinalSignoffCard } from './FinalSignoffCard';
import { workHref } from './workLinks';

const TEXT = CASE_TEXT;

const versionMeta = (version: ThesisVersion, current: boolean) => {
  const date = formatShortDate(version.submittedAt);
  return version.status === 'internal_review' ? TEXT.versionMeta.internal_review(date, current) : TEXT.versionMeta[version.status](date);
};

function CommitteeCard({ detail }: { detail: AcademicCaseDetail }) {
  const user = useCurrentUser();
  const { researchCase, reviews, currentVersion } = detail;
  const onCurrent = (userId: string): Review | undefined =>
    currentVersion ? reviews.find((review) => review.kind === 'thesis' && review.subjectId === currentVersion.id && review.reviewerId === userId) : undefined;

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <CardHeader className="mb-0" title={TEXT.team} />
      <ul className="flex flex-col gap-4">
        {researchCase.supervisors.map((member) => {
          const review = onCurrent(member.userId);
          const state = review ? TEXT.teamDecision[review.status] : TEXT.teamDecision.none;
          return (
            <li key={member.userId} className="flex flex-col gap-0.5">
              <span className="inline-flex items-center gap-2 type-body-medium text-fg">
                {member.name}
                {member.userId === user.id && <StatusBadge size="sm">{TEXT.you}</StatusBadge>}
              </span>
              <span className={cn('type-label', review?.status === 'changes_requested' ? 'text-warning' : 'text-fg-muted')}>
                {`${SUPERVISOR_ROLE_LABELS[member.role]} · ${state}`}
              </span>
              {review?.comment && <span className="type-caption text-fg-muted">“{review.comment}”</span>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function CaseDetail({ detail, links }: { detail: AcademicCaseDetail; links: AcademicLinks }) {
  const user = useCurrentUser();
  const { researchCase, cycles, clearances, work, role, currentVersion } = detail;
  const approved = approvedTitle(researchCase);
  const title = latestTitle(researchCase);
  const versions = [...researchCase.versions].sort((a, b) => b.number - a.number);
  const primaryWork = work[0];
  const { studentId, id: caseId } = researchCase;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[{ label: COMMON.students, to: links.students }, { label: researchCase.studentName }, { label: caseId }]}
        title={researchCase.studentName}
        description={`${researchCase.programme} · ${caseId} · ${TEXT.yourRole(ROLE_LABELS[role])}`}
        actions={<StageBadge status={researchCase.stage} />}
      />

      <Card padding="lg" className="flex flex-col gap-4">
        <p className="type-label text-fg-muted uppercase">{approved ? TEXT.approvedTitle : TEXT.proposedTitle}</p>
        <h2 className="type-section text-fg">{caseTitle(researchCase)}</h2>
        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[10rem_minmax(0,1fr)_minmax(0,1fr)_auto]">
          <span className="type-label text-fg-muted">{TEXT.actionOwner}</span>
          <span className="type-body-medium text-fg">{researchCase.actionOwner}</span>
          <span className="type-label text-warning">{researchCase.dueAt ? `${researchCase.nextAction} · ${TEXT.due(formatDate(researchCase.dueAt))}` : researchCase.nextAction}</span>
          <div className="flex flex-wrap gap-2">
            {title && (title.status === 'submitted' || title.status === 'amendment_requested') && (
              <Link to={links.titleReview(studentId, caseId)} className={buttonClasses({ variant: 'secondary' })}>
                {TEXT.openTitleReview}
              </Link>
            )}
            {primaryWork && (
              <Link to={workHref(primaryWork, links)} className={buttonClasses({})}>
                {COMMON.openReview}
              </Link>
            )}
          </div>
        </div>
      </Card>

      <FinalSignoffCard caseId={caseId} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card padding="lg">
          <CardHeader title={TEXT.versions} />
          {versions.length === 0 ? (
            <p className="type-body text-fg-muted">{TEXT.noVersions}</p>
          ) : (
            <ol className="flex flex-col divide-y divide-border">
              {versions.map((version) => {
                const versionReviews = detail.reviews.filter((review) => review.kind === 'thesis' && review.subjectId === version.id);
                // Open the caller's own review when they have one, otherwise a read-only committee review.
                const myReview = versionReviews.find((review) => review.reviewerId === user.id) ?? versionReviews[0];
                return (
                  <li key={version.id} className="grid grid-cols-1 gap-2 py-3 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center">
                    {myReview ? (
                      <Link to={links.review(myReview.id)} className="type-body-medium text-fg hover:text-primary">
                        {versionLabel(version)}
                      </Link>
                    ) : (
                      <span className="type-body-medium text-fg">{versionLabel(version)}</span>
                    )}
                    <span className="type-label text-fg-muted">{versionMeta(version, version.id === currentVersion?.id)}</span>
                    <VersionStatusBadge status={version.status} size="sm" />
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
        <CommitteeCard detail={detail} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card padding="lg">
          <CardHeader title={TEXT.corrections} />
          {cycles.length === 0 ? (
            <p className="type-body text-fg-muted">{TEXT.noCorrections}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {cycles.map((cycle) => (
                <li key={cycle.id} className="flex items-center justify-between gap-3">
                  <Link to={links.correction(cycle.id)} className="type-body text-fg hover:text-primary">
                    {TEXT.cycleLine(cycle.number, CORRECTION_STATUS_LABELS[cycle.status].toLowerCase())}
                  </Link>
                  <CorrectionStatusBadge status={cycle.status} size="sm" />
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card padding="lg" className="flex flex-col gap-3">
          <CardHeader className="mb-0" title={TEXT.clearance} />
          {clearances[0] ? (
            <div className="flex items-center justify-between gap-3">
              <span className="type-body text-fg">{CLEARANCE_STATUS_LABELS[clearances[0].status]}</span>
              <ClearanceStatusBadge status={clearances[0].status} size="sm" />
            </div>
          ) : (
            <p className="type-body text-fg-muted">{TEXT.noClearance}</p>
          )}
          {clearances[0] && (
            <Link to={links.clearance(studentId, caseId)} className="type-body-medium text-primary hover:underline">
              {TEXT.openClearance} →
            </Link>
          )}
          {researchCase.externalReport && (
            <Link to={links.externalContext(studentId, caseId)} className="type-body-medium text-primary hover:underline">
              {TEXT.openExternal} →
            </Link>
          )}
        </Card>
      </div>

      <Card padding="lg">
        <CardHeader title={TEXT.timeline} />
        <ol className="flex flex-col gap-3">
          {researchCase.activity.map((item) => (
            <li key={item.id} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4">
              <span className="type-label text-fg-muted">{`${formatShortDate(item.at)} · ${formatTime(item.at)}`}</span>
              <span className="inline-flex flex-wrap items-center gap-2 type-body text-fg">
                {item.text}
                {!item.studentVisible && <StatusBadge size="sm">{TEXT.internalOnly}</StatusBadge>}
              </span>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}

export interface AcademicCaseScreenProps extends LinksProps {
  caseId: string;
}

/** Student identity, versions, committee, corrections, clearance and timeline (Figma AI03). */
export function AcademicCaseScreen({ caseId, links }: AcademicCaseScreenProps) {
  const query = useAcademicCase(caseId);
  return (
    <QueryView query={query} loading={<SkeletonDetail />}>
      {(detail) => <CaseDetail detail={detail} links={links} />}
    </QueryView>
  );
}
