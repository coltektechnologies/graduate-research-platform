import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClasses, Card, CardHeader, Panel, StatusBadge, type BadgeTone } from '@/shared/components/ui';
import type { ResearchCase } from '@/shared/types/lifecycle';
import { cn } from '@/shared/utils/cn';
import { formatDate, formatShortDate, formatTime } from '@/shared/utils/format';
import { DEFENSE_TEXT } from '@/features/lifecycle/students/content';
import type { CaseScreenProps } from '@/features/lifecycle/students/types';
import { CaseFrame } from './CaseFrame';
import { GraduationBlockedDialog } from './GraduationBlockedDialog';
import { graduationBlockers } from './insights';

const TEXT = DEFENSE_TEXT;

interface JourneyStep {
  id: string;
  label: string;
  value: string;
  tone: BadgeTone | 'idle';
}

const journeyFor = (researchCase: ResearchCase): JourneyStep[] => {
  const { defense } = researchCase;
  const completed = researchCase.status === 'completed';
  const passed = Boolean(defense?.outcome?.toLowerCase().startsWith('pass'));
  return [
    { id: 'scheduled', label: TEXT.steps.scheduled, value: defense ? formatShortDate(defense.startsAt) : '—', tone: defense ? 'success' : 'idle' },
    { id: 'outcome', label: TEXT.steps.outcome, value: defense ? (defense.outcome ?? TEXT.pending) : '—', tone: passed ? 'success' : defense ? 'info' : 'idle' },
    { id: 'corrections', label: TEXT.steps.corrections, value: completed ? TEXT.cleared : '—', tone: completed ? 'success' : 'idle' },
    { id: 'completion', label: TEXT.steps.completion, value: completed && researchCase.completedAt ? formatShortDate(researchCase.completedAt) : '—', tone: completed ? 'success' : 'idle' },
    { id: 'graduation', label: TEXT.steps.graduation, value: completed ? TEXT.recorded : '—', tone: completed ? 'success' : 'idle' },
  ];
};

const STEP_TONES: Record<JourneyStep['tone'], string> = {
  success: 'bg-success-soft border-success/20',
  info: 'bg-info-soft border-info/20',
  warning: 'bg-warning-soft border-warning/25',
  danger: 'bg-danger-soft border-danger/25',
  neutral: 'bg-surface-muted border-border',
  idle: 'bg-surface-muted border-border text-fg-muted',
};

/** Defense schedule, completion journey and graduation status (Figma S10). */
export function DefenseScreen({ caseId, links }: CaseScreenProps) {
  const [blockedOpen, setBlockedOpen] = useState(false);

  return (
    <CaseFrame caseId={caseId} links={links} tab="defense" description={() => TEXT.description}>
      {({ researchCase, repositoryRecordId }) => {
        const { defense } = researchCase;
        const blockers = graduationBlockers(researchCase);
        return (
          <div className="flex flex-col gap-6">
            <Card padding="lg" className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-col gap-2">
                <StatusBadge tone={defense ? 'success' : 'neutral'} size="sm">
                  {defense ? TEXT.scheduled : TEXT.notScheduled}
                </StatusBadge>
                <p className="type-section text-fg">{defense?.title ?? TEXT.notScheduled}</p>
                <p className="type-body text-fg-muted">{defense ? TEXT.meta(`${formatDate(defense.startsAt)} · ${formatTime(defense.startsAt)} GMT`, defense.venue) : TEXT.notScheduledText}</p>
                {defense && <p className="type-caption text-fg-muted">{TEXT.attempt(defense.attempt, defense.versionLabel)}</p>}
              </div>
              {repositoryRecordId && (
                <Link to={links.record(repositoryRecordId)} className={buttonClasses({ variant: 'secondary' })}>
                  {TEXT.viewRecord}
                </Link>
              )}
            </Card>

            <section className="flex flex-col gap-3">
              <h2 className="type-section text-fg">{TEXT.journey}</h2>
              <ol className="stagger grid grid-cols-2 gap-3 md:grid-cols-5">
                {journeyFor(researchCase).map((step) => (
                  <li key={step.id} className={cn('flex min-h-28 flex-col justify-between gap-3 rounded-md border p-4', STEP_TONES[step.tone])}>
                    <span className={cn('type-body-medium', step.tone === 'idle' ? 'text-fg-muted' : 'text-fg')}>{step.label}</span>
                    <span className={cn('type-label', step.tone === 'info' ? 'text-info' : 'text-fg-muted')}>{step.value}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card padding="lg">
                <CardHeader title={TEXT.schedule} />
                <dl className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-3">
                  <dt className="type-label text-fg-muted">{TEXT.fields.date}</dt>
                  <dd className="type-body text-fg">{defense ? formatDate(defense.startsAt) : '—'}</dd>
                  <dt className="type-label text-fg-muted">{TEXT.fields.time}</dt>
                  <dd className="type-body text-fg">{defense ? `${formatTime(defense.startsAt)} GMT` : '—'}</dd>
                  <dt className="type-label text-fg-muted">{TEXT.fields.venue}</dt>
                  <dd className="type-body text-fg">{defense?.venue ?? '—'}</dd>
                  <dt className="type-label text-fg-muted">{TEXT.fields.panel}</dt>
                  <dd className="type-body text-fg">{defense ? TEXT.panelMembers(defense.panelSize) : '—'}</dd>
                </dl>
              </Card>
              <Card padding="lg" className="flex flex-col gap-3">
                <CardHeader className="mb-0" title={TEXT.meaning} />
                <p className="type-body text-fg-muted">{TEXT.meaningText}</p>
                {blockers.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <StatusBadge tone="warning">{TEXT.graduationNotEligible}</StatusBadge>
                    <Button variant="ghost" size="sm" onClick={() => setBlockedOpen(true)}>
                      {TEXT.checkStatus}
                    </Button>
                  </div>
                ) : (
                  <StatusBadge tone="success">{TEXT.graduated}</StatusBadge>
                )}
              </Card>
            </div>

            <Panel tone="info" size="sm">
              {TEXT.history}
            </Panel>

            <GraduationBlockedDialog open={blockedOpen} onClose={() => setBlockedOpen(false)} blockers={blockers} />
          </div>
        );
      }}
    </CaseFrame>
  );
}
