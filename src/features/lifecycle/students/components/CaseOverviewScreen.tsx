import { Link } from 'react-router-dom';
import { CaseProgress, StageBadge, SUPERVISOR_ROLE_LABELS, TITLE_STATUS_LABELS } from '@/shared/components/lifecycle';
import { Card, CardHeader, Panel, Timeline } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import { formatDate } from '@/shared/utils/format';
import { approvedTitle, caseTitle, daysBetween, latestTitle, versionLabel } from '@/shared/utils/lifecycle';
import { studentNow } from '@/features/lifecycle/students/api/studentApi';
import { OVERVIEW_TEXT } from '@/features/lifecycle/students/content';
import type { CaseScreenProps, StudentCaseDetail, StudentLinks } from '@/features/lifecycle/students/types';
import { CaseFrame } from './CaseFrame';
import { stamp, versionUnderReview } from './insights';

const TEXT = OVERVIEW_TEXT;

function WhatNext({ detail, links }: { detail: StudentCaseDetail; links: StudentLinks }) {
  const { researchCase, submissionBlocker } = detail;
  const underReview = versionUnderReview(researchCase);
  const body =
    researchCase.stage === 'internal_review' ? TEXT.whatNextBody.internal_review(underReview ? versionLabel(underReview) : 'your thesis') : TEXT.whatNextBody[researchCase.stage];
  const link = underReview
    ? { label: TEXT.viewSubmitted, to: links.submission(researchCase.id, underReview.id) }
    : researchCase.stage === 'corrections'
      ? { label: TEXT.openCorrections, to: links.corrections(researchCase.id) }
      : !submissionBlocker
        ? { label: TEXT.startSubmission, to: links.newSubmission(researchCase.id) }
        : null;

  return (
    <Panel tone="info" title={TEXT.whatNext} className="h-full items-start sm:flex-col sm:items-start">
      <div className="flex flex-col gap-4">
        <p className="type-body text-fg">{body}</p>
        {link && (
          <Link to={link.to} className="type-body-medium text-primary hover:underline">
            {link.label} →
          </Link>
        )}
      </div>
    </Panel>
  );
}

function TitleCard({ detail, links }: { detail: StudentCaseDetail; links: StudentLinks }) {
  const { researchCase } = detail;
  const approved = approvedTitle(researchCase);
  const latest = latestTitle(researchCase);
  const pending = latest && latest !== approved && (latest.status === 'submitted' || latest.status === 'amendment_requested');

  return (
    <Card padding="lg" className="flex h-full flex-col gap-3">
      <p className="type-label text-fg-muted uppercase">{approved ? TEXT.approvedTitle : TEXT.proposedTitle}</p>
      <p className="type-card-heading text-fg">{caseTitle(researchCase) || TEXT.noTitle}</p>
      <div className="mt-auto flex flex-col gap-2 pt-4">
        {approved?.decidedAt && approved.decidedBy && <p className="type-label text-fg-muted">{TEXT.approvedBy(formatDate(approved.decidedAt), approved.decidedBy)}</p>}
        {pending && <p className="type-label text-warning">{`${TITLE_STATUS_LABELS[latest.status]} · ${TEXT.awaitingDecision}`}</p>}
        {researchCase.status === 'active' && (
          <Link to={links.title(researchCase.id)} className="type-body-medium text-primary hover:underline">
            {approved ? TEXT.requestAmendment : TEXT.proposeTitle} →
          </Link>
        )}
      </div>
    </Card>
  );
}

function Milestones({ detail }: { detail: StudentCaseDetail }) {
  const { researchCase, clearance } = detail;
  const now = studentNow();
  const days = researchCase.dueAt ? daysBetween(now, researchCase.dueAt) : null;
  const pastClearance = ['external_review', 'defense', 'completion', 'completed'].includes(researchCase.stage);
  const M = TEXT.milestone;
  const rows = [
    {
      label: researchCase.nextAction || M.currentStep,
      value: researchCase.dueAt ? `Due ${formatDate(researchCase.dueAt)}` : M.noDeadline,
      tone: days !== null && days < 0 ? 'text-danger' : days !== null && days <= 3 ? 'text-warning' : 'text-fg',
    },
    {
      label: M.gsSubmission,
      value: pastClearance ? M.submitted : clearance?.status === 'pending' ? M.pendingClearance : M.notAvailable,
      tone: 'text-fg',
    },
    {
      label: M.defenseEligibility,
      value: researchCase.stage === 'completed' ? M.complete : researchCase.defense ? M.eligible : M.pendingExternal,
      tone: 'text-fg',
    },
  ];
  return (
    <Card padding="lg">
      <dl className="flex flex-col gap-5">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-1 gap-1 sm:grid-cols-2 sm:gap-4">
            <dt className="type-label text-fg-muted">{row.label}</dt>
            <dd className={cn('type-body-medium', row.tone)}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/** Research case hub (Figma S03). */
export function CaseOverviewScreen({ caseId, links }: CaseScreenProps) {
  const now = studentNow();
  return (
    <CaseFrame
      caseId={caseId}
      links={links}
      tab="overview"
      title={(detail) => caseTitle(detail.researchCase) || detail.researchCase.id}
      description={(detail) => `${detail.researchCase.programme} · ${detail.researchCase.academicYear}`}
      actions={(detail) => <StageBadge status={detail.researchCase.stage} />}
    >
      {(detail) => {
        const { researchCase } = detail;
        return (
          <div className="flex flex-col gap-6">
            <CaseProgress
              stage={researchCase.stage}
              footer={TEXT.progressFooter(researchCase.actionOwner, researchCase.nextAction, researchCase.dueAt ? formatDate(researchCase.dueAt) : null)}
            />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <WhatNext detail={detail} links={links} />
              <TitleCard detail={detail} links={links} />
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="flex flex-col gap-3">
                <h2 className="type-section text-fg">{TEXT.supervisors}</h2>
                <Card padding="lg" className="flex flex-col gap-5">
                  {researchCase.supervisors.map((supervisor) => (
                    <div key={supervisor.userId} className="flex flex-col gap-0.5">
                      <p className="type-body-medium text-fg">{supervisor.name}</p>
                      <p className="type-label text-fg-muted">{`${SUPERVISOR_ROLE_LABELS[supervisor.role]} · ${supervisor.specialisation}`}</p>
                    </div>
                  ))}
                </Card>
              </section>
              <section className="flex flex-col gap-3">
                <h2 className="type-section text-fg">{TEXT.milestones}</h2>
                <Milestones detail={detail} />
              </section>
            </div>
            <Card padding="lg">
              <CardHeader title={TEXT.activity} />
              <Timeline items={researchCase.activity.slice(0, 6).map((item) => ({ id: item.id, time: stamp(item.at, now), title: item.text }))} />
            </Card>
          </div>
        );
      }}
    </CaseFrame>
  );
}
