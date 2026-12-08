import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { dueLabel, StageBadge } from '@/shared/components/lifecycle';
import { buttonClasses, Card, PageHeader, Panel, QueryView, SkeletonDetail, StateMessage } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import { formatDate } from '@/shared/utils/format';
import { caseTitle, daysBetween, versionLabel } from '@/shared/utils/lifecycle';
import { staggerStyle } from '@/shared/utils/stagger';
import { studentNow } from '@/features/lifecycle/students/api/studentApi';
import { DASHBOARD_TEXT, DEFENSE_TEXT, NEXT_STEP_TEXT } from '@/features/lifecycle/students/content';
import { useMyCase, useMyCases } from '@/features/lifecycle/students/hooks';
import type { LinksProps, StudentCaseDetail } from '@/features/lifecycle/students/types';
import { GraduationBlockedDialog } from './GraduationBlockedDialog';
import { attentionFor, graduationBlockers, respondedCount, reviewsFor, stamp, versionUnderReview } from './insights';

const TEXT = DASHBOARD_TEXT;

const nextStepFor = (detail: StudentCaseDetail): string => {
  const { stage } = detail.researchCase;
  if (stage === 'internal_review') {
    const version = versionUnderReview(detail.researchCase);
    return NEXT_STEP_TEXT.internal_review(version ? versionLabel(version) : 'your thesis');
  }
  return NEXT_STEP_TEXT[stage];
};

function GlanceCard({ title, value, action }: { title: string; value: string; action: ReactNode }) {
  return (
    <Card padding="lg" className="flex flex-col gap-3">
      <p className="type-card-heading text-fg">{title}</p>
      <p className="type-body text-fg-muted">{value}</p>
      <div className="mt-1">{action}</div>
    </Card>
  );
}

function ActiveCaseDashboard({ caseId, links }: LinksProps & { caseId: string }) {
  const query = useMyCase(caseId);
  const [blockedOpen, setBlockedOpen] = useState(false);
  const now = studentNow();

  return (
    <QueryView query={query} loading={<SkeletonDetail />}>
      {(detail) => {
        const { researchCase, reviews } = detail;
        const underReview = versionUnderReview(researchCase);
        const versionReviews = underReview ? reviewsFor(reviews, underReview.id) : [];
        const attention = attentionFor(detail, links);
        const days = researchCase.dueAt ? daysBetween(now, researchCase.dueAt) : null;
        const blockers = graduationBlockers(researchCase);

        return (
          <div className="flex flex-col gap-8">
            <PageHeader title={TEXT.title} description={`${researchCase.programme} · ${researchCase.institution}`} />

            <Card padding="lg" className="flex animate-rise flex-col gap-5">
              <div className="flex flex-col gap-3">
                <p className="type-label text-primary uppercase">{TEXT.currentCase}</p>
                <h2 className="type-section text-fg">{caseTitle(researchCase)}</h2>
                <div className="flex flex-wrap items-center gap-3">
                  <StageBadge status={researchCase.stage} />
                  <span className="type-label text-fg-muted">{TEXT.caseMeta(researchCase.programme, researchCase.academicYear, researchCase.id)}</span>
                </div>
              </div>
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="flex flex-col gap-1.5">
                  <p className="type-label text-fg-muted">{TEXT.nextStep}</p>
                  <p className="type-body-medium text-fg">{nextStepFor(detail)}</p>
                  {days !== null && researchCase.dueAt && (
                    <p className={cn('type-label', days < 0 ? 'text-danger' : 'text-warning')}>
                      {researchCase.nextAction} · {dueLabel(days).toLowerCase()} · {formatDate(researchCase.dueAt)}
                    </p>
                  )}
                </div>
                <Link to={links.case(researchCase.id)} className={buttonClasses({})}>
                  {TEXT.openCase}
                </Link>
              </div>
            </Card>

            <section className="flex flex-col gap-4">
              <h2 className="type-section text-fg">{TEXT.atAGlance}</h2>
              <div className="stagger grid grid-cols-1 gap-4 md:grid-cols-3">
                <div style={staggerStyle(0)}>
                  <GlanceCard
                    title={TEXT.workingDraft}
                    value={researchCase.workingDraft.savedAt ? TEXT.draftSaved(stamp(researchCase.workingDraft.savedAt, now).toLowerCase()) : TEXT.draftEmpty}
                    action={
                      <Link to={links.draft(researchCase.id)} className={buttonClasses({ variant: 'subtle', size: 'sm' })}>
                        {TEXT.continueEditing}
                      </Link>
                    }
                  />
                </div>
                <div style={staggerStyle(1)}>
                  <GlanceCard
                    title={TEXT.latestReview}
                    value={underReview ? TEXT.responded(respondedCount(versionReviews), versionReviews.length) : TEXT.noReview}
                    action={
                      <Link to={links.reviews} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                        {TEXT.viewReviews}
                      </Link>
                    }
                  />
                </div>
                <div style={staggerStyle(2)}>
                  <GlanceCard
                    title={TEXT.defense}
                    value={researchCase.defense ? TEXT.defenseScheduled(formatDate(researchCase.defense.startsAt)) : TEXT.defenseNotEligible}
                    action={
                      researchCase.defense ? (
                        <Link to={links.defense(researchCase.id)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                          {DEFENSE_TEXT.title}
                        </Link>
                      ) : (
                        <button type="button" onClick={() => setBlockedOpen(true)} className={buttonClasses({ variant: 'ghost', size: 'sm', className: 'bg-surface-muted' })}>
                          {TEXT.seeRequirements}
                        </button>
                      )
                    }
                  />
                </div>
              </div>
            </section>

            <section className="flex flex-col gap-4">
              <h2 className="type-section text-fg">{TEXT.recentActivity}</h2>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <Card padding="lg">
                  {researchCase.activity.length === 0 ? (
                    <p className="type-body text-fg-muted">{TEXT.noActivity}</p>
                  ) : (
                    <ol className="flex flex-col gap-4">
                      {researchCase.activity.slice(0, 5).map((item) => (
                        <li key={item.id} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
                          <span className="type-label text-fg-muted">{stamp(item.at, now)}</span>
                          <span className="type-body text-fg">{item.text}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </Card>
                {attention ? (
                  <Panel tone={attention.tone} title={TEXT.needsAttention} className="items-start sm:flex-col sm:items-start">
                    <div className="flex flex-col gap-3">
                      <p className="type-body text-fg">{attention.text}</p>
                      {attention.to && (
                        <Link to={attention.to} className="type-body-medium text-primary hover:underline">
                          {attention.linkLabel} →
                        </Link>
                      )}
                    </div>
                  </Panel>
                ) : (
                  <Panel tone="success" title={TEXT.allClear} className="items-start sm:flex-col sm:items-start">
                    {TEXT.allClearText}
                  </Panel>
                )}
              </div>
            </section>

            <GraduationBlockedDialog open={blockedOpen} onClose={() => setBlockedOpen(false)} blockers={blockers} />
          </div>
        );
      }}
    </QueryView>
  );
}

/** Student landing page (Figma S01). Shows the no-active-case state (Figma M08) when nothing is active. */
export function StudentDashboardScreen({ links }: LinksProps) {
  const cases = useMyCases();

  return (
    <QueryView query={cases} loading={<SkeletonDetail />}>
      {(list) => {
        const active = list.find((item) => item.status === 'active');
        if (active) return <ActiveCaseDashboard caseId={active.id} links={links} />;
        return (
          <div className="flex flex-col gap-6">
            <PageHeader title={TEXT.title} />
            <StateMessage
              icon="researchCases"
              tone="info"
              title={TEXT.noCase.title}
              description={TEXT.noCase.description}
              action={
                <>
                  <Link to={links.supportRequest} className={buttonClasses({ size: 'sm' })}>
                    {TEXT.noCase.action}
                  </Link>
                  {list.length > 0 && (
                    <Link to={links.cases} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                      {TEXT.noCase.previous}
                    </Link>
                  )}
                </>
              }
            />
            <Panel size="sm">{TEXT.noCase.note}</Panel>
          </div>
        );
      }}
    </QueryView>
  );
}
