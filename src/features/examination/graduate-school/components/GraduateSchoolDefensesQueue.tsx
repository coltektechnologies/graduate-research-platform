import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { ApiError } from '@/shared/api';
import { humanise, stageLabel } from '@/shared/components/lifecycle';
import { buttonClasses, Card, EmptyState, PageHeader, Panel, QueryView, StatusBadge, Textarea } from '@/shared/components/ui';
import { useQuery } from '@/shared/hooks/useQuery';
import { dataChanges } from '@/shared/utils/emitter';
import { recordDefenseClearance } from '../api/correctionsApi';
import { createAttempt, getDefenseQueue, type DefenseEligibility, type DefenseSession } from '../api/defensesApi';
import { SESSIONS_TEXT } from '../content/defenseSessions';
import { DEFENSES_TEXT as TEXT } from '../content/defenses';
import { useInstitutionId } from '../hooks/useStudents';
import { CommandButton } from './ExaminationShared';

const Q = SESSIONS_TEXT.queue;

type QueueState = keyof typeof TEXT.state;

const stateOf = (item: DefenseEligibility): QueueState => {
  if (item.attemptStatus) return 'scheduled';
  if (item.canSchedule && item.eligible) return 'schedule';
  if (item.canClear && !item.clearanceId) return 'clear';
  return 'blocked';
};

const STATE_TONE = { schedule: 'success', clear: 'warning', scheduled: 'info', blocked: 'danger' } as const;

/** A re-defense is offered when the backend lists it, or when the last outcome asked for one and the rules allow it. */
const offersReDefense = (item: DefenseEligibility) =>
  item.availableActions.some((action) => action.includes('attempt')) ||
  (item.lastOutcome === 're_defense_required' &&
    item.reDefenseAllowed !== false &&
    (item.maxAttempts === null || (item.attemptNumber ?? 0) < item.maxAttempts) &&
    (!item.clearanceRequired || !item.newClearance || item.clearanceId !== null));

function RowActions({ institutionId, row, onDone }: { institutionId: string; row: DefenseEligibility; onDone: () => void }) {
  const [reason, setReason] = useState('');
  const clearable = row.canClear && !row.clearanceId && row.sourceReportId !== null && row.versionId !== null;
  return (
    <>
      {clearable && (
        <CommandButton
          size="sm"
          title={Q.clearTitle}
          description={Q.clearText}
          success={Q.cleared}
          disabled={reason.trim() === ''}
          run={(key) => recordDefenseClearance(institutionId, row.id, row.revision, row.sourceReportId ?? '', row.versionId ?? '', reason, key)}
          body={<Textarea label={SESSIONS_TEXT.common.reason} hint={SESSIONS_TEXT.common.reasonHint} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />}
          onDone={onDone}
        >
          {Q.clear}
        </CommandButton>
      )}
      {offersReDefense(row) && row.versionId !== null && (
        <CommandButton size="sm" variant="secondary" tone="warning" title={Q.redefenseTitle} description={Q.redefenseText} success={Q.redefenseStarted} run={(key) => createAttempt(institutionId, row, key)} onDone={onDone}>
          {Q.redefense}
        </CommandButton>
      )}
    </>
  );
}

const nextPublished = (sessions: readonly DefenseSession[]): DefenseSession | undefined => {
  const now = Date.now();
  return sessions
    .filter((item) => item.status === 'published' && Date.parse(item.endsAt) >= now)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0];
};

const formatSession = (session: DefenseSession) => {
  const start = new Date(session.startsAt);
  const end = new Date(session.endsAt);
  const date = start.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  const time = (value: Date) => value.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  return TEXT.sessionLine(`${date}, ${time(start)}–${time(end)}`, session.venue, session.slotCount);
};

export function GraduateSchoolDefensesQueue() {
  const institutionId = useInstitutionId();
  const queue = useQuery(`defense-queue:${institutionId}`, () => getDefenseQueue(institutionId), dataChanges.subscribe);
  const restricted = queue.error instanceof ApiError && queue.error.status === 403;

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.title}
        description={TEXT.description}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to={PATHS.graduateSchool.defenseSessions} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
              {Q.sessions}
            </Link>
            <Link to={PATHS.graduateSchool.scheduleDefense} className={buttonClasses({ size: 'sm' })}>
              {TEXT.createSession}
            </Link>
          </div>
        }
      />
      {restricted ? (
        <Panel tone="info" size="sm">
          {TEXT.restricted}
        </Panel>
      ) : (
        <QueryView query={queue} error={{ title: TEXT.error }}>
          {({ students, sessions }) => {
            const states = students.map(stateOf);
            const count = (state: QueueState) => states.filter((item) => item === state).length;
            const upcoming = sessions.filter((item) => item.status === 'published' && Date.parse(item.endsAt) >= Date.now());
            const next = nextPublished(sessions);
            const metrics = [
              { label: TEXT.readyToSchedule, value: count('schedule') },
              { label: TEXT.awaitingClearance, value: count('clear') },
              { label: TEXT.blocked, value: count('blocked') },
              { label: TEXT.upcomingSessions, value: upcoming.length },
            ];
            return (
              <>
                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label={TEXT.overview}>
                  {metrics.map((metric) => (
                    <Card key={metric.label} padding="md" className="flex flex-col gap-3">
                      <p className="text-caption text-fg-muted">{metric.label}</p>
                      <p className="text-page-title font-bold tabular-nums text-fg">{metric.value}</p>
                    </Card>
                  ))}
                </section>

                <Card padding="md" className="flex flex-col gap-2 border-info/20 bg-info-soft sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-body font-semibold text-info">{TEXT.nextSession}</h2>
                    <p className="mt-1 text-caption text-fg">{next ? formatSession(next) : TEXT.noSession}</p>
                  </div>
                  {next && (
                    <Link
                      to={buildPath(PATHS.graduateSchool.defense, { defenseId: next.id })}
                      className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                    >
                      {TEXT.openSession}
                    </Link>
                  )}
                </Card>

                <section className="flex flex-col gap-4" aria-labelledby="defense-queue-heading">
                  <h2 id="defense-queue-heading" className="text-section font-semibold text-fg">
                    {TEXT.queueTitle}
                  </h2>
                  {students.length === 0 ? (
                    <EmptyState icon="defenses" title={TEXT.empty} description={TEXT.emptyText} />
                  ) : (
                    <ul className="flex flex-col gap-3">
                      {students.map((student, index) => {
                        const state = states[index] ?? 'blocked';
                        return (
                          <li key={student.id}>
                            <Card
                              padding="md"
                              className="grid gap-3 md:grid-cols-[minmax(10rem,1.2fr)_minmax(10rem,1.5fr)_minmax(8rem,1fr)_9rem_auto] md:items-center"
                            >
                              <div className="min-w-0">
                                <h3 className="text-body font-semibold text-fg">{student.name}</h3>
                                <p className="text-caption text-fg-muted">{student.programme}</p>
                              </div>
                              <p className="text-caption text-fg">{student.title ?? TEXT.untitled}</p>
                              <p className="text-caption text-fg-muted">
                                {student.attemptNumber ? `${stageLabel(student.stage)} · ${TEXT.attempt(student.attemptNumber)}` : stageLabel(student.stage)}
                              </p>
                              <StatusBadge
                                tone={STATE_TONE[state]}
                                title={student.blockedReasons.length ? student.blockedReasons.map(humanise).join(', ') : undefined}
                              >
                                {TEXT.state[state]}
                              </StatusBadge>
                              <div className="flex flex-wrap items-center justify-end gap-2">
                                <RowActions institutionId={institutionId} row={student} onDone={queue.refetch} />
                                <Link
                                  to={buildPath(PATHS.graduateSchool.researchCase, { caseId: student.id })}
                                  className="text-caption font-medium text-primary hover:text-primary-hover"
                                >
                                  {TEXT.openCase}
                                </Link>
                              </div>
                            </Card>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              </>
            );
          }}
        </QueryView>
      )}
    </div>
  );
}
