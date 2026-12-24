import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { ApiError } from '@/shared/api';
import { humanise, useFileDownload } from '@/shared/components/lifecycle';
import {
  Button,
  buttonClasses,
  Card,
  ChoiceCard,
  ConfirmDialog,
  DescriptionList,
  EmptyState,
  Input,
  PageHeader,
  Panel,
  QueryView,
  Select,
  SkeletonDetail,
  SkeletonList,
  StatusBadge,
  Textarea,
} from '@/shared/components/ui';
import { useQuery } from '@/shared/hooks/useQuery';
import { useToast } from '@/shared/hooks/useToast';
import { dataChanges } from '@/mocks';
import { formatDate, formatDateTime } from '@/shared/utils/format';
import {
  clearCycle,
  correctedVersionPath,
  createCycle,
  dispatchReReview,
  getCycle,
  getRoutingPreview,
  listCycles,
  recordDefenseClearance,
  releaseCycle,
  replaceReReviewer,
  routeCycle,
  supersedeCycle,
  type CorrectionCycle,
} from '../api/correctionsApi';
import { getAssignment, type ExternalReport } from '../api/externalApi';
import { getResearchCase } from '../api/researchCasesApi';
import { CORRECTION_LABELS, CORRECTION_TONES, CORRECTIONS_TEXT } from '../content/corrections';
import { useInstitutionId } from '../hooks/useStudents';
import { choiceValid, dateInput, EMPTY_CHOICE, endOfDay, errorText, isMissing, useDeadlines, useRetryKey } from './examinationHelpers';
import { DeadlineFields, ExaminerPicker, NotFound } from './ExaminationShared';

const TEXT = CORRECTIONS_TEXT;
const P = PATHS.graduateSchool;
const subscribe = dataChanges.subscribe;

const label = (value: string | null | undefined) => (value ? (CORRECTION_LABELS[value] ?? humanise(value)) : '—');
const sentence = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

function CycleStatus({ value }: { value: string }) {
  return <StatusBadge tone={CORRECTION_TONES[value] ?? 'neutral'}>{sentence(label(value))}</StatusBadge>;
}

/** The backend lists what the caller may do next; names are matched loosely so a suffix does not hide an action. */
const can = (cycle: CorrectionCycle, action: string) => cycle.availableActions.some((item) => item.includes(action));

const cyclePath = (cycle: { caseId: string; id: string }) => buildPath(P.correctionCycle, { caseId: cycle.caseId, cycleId: cycle.id });

// ---------------------------------------------------------------- queue

const STATUS_FILTERS = ['', 'draft', 'student_work', 'submitted', 'verification', 're_review', 'cleared', 'superseded'];

export function GraduateSchoolCorrectionsQueue() {
  const institutionId = useInstitutionId();
  const [status, setStatus] = useState('');
  const [term, setTerm] = useState('');
  const cycles = useQuery(`correction-cycles:${institutionId}:${status}`, () => listCycles(institutionId, { status }), subscribe);
  const needle = term.trim().toLowerCase();

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.queue.title} description={TEXT.queue.description} />
      <div className="flex flex-wrap items-end gap-3">
        <Input aria-label={TEXT.queue.search} placeholder={TEXT.queue.search} leftIcon="search" size="md" value={term} onChange={(e) => setTerm(e.target.value)} containerClassName="w-full max-w-md" />
        <Select
          label={TEXT.queue.status}
          size="md"
          containerClassName="w-56"
          options={STATUS_FILTERS.map((value) => ({ value, label: value ? sentence(label(value)) : TEXT.queue.all }))}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        />
      </div>
      <QueryView
        query={cycles}
        loading={<SkeletonList rows={4} />}
        error={{ title: TEXT.cycle.loadError }}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="reviews" title={TEXT.queue.empty} description={TEXT.queue.emptyText} filtered={status !== ''} onClearFilters={() => setStatus('')} />}
      >
        {(list) => {
          const shown = list.filter((item) => !needle || `${item.studentName} ${item.title}`.toLowerCase().includes(needle));
          if (shown.length === 0) return <EmptyState filtered onClearFilters={() => setTerm('')} />;
          return (
            <ul className="flex flex-col gap-3">
              {shown.map((item) => (
                <li key={item.id}>
                  <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(10rem,1fr)_minmax(12rem,1.5fr)_auto_7.5rem] md:items-center">
                    <div className="min-w-0">
                      <h2 className="text-body font-semibold text-fg">{item.studentName}</h2>
                      <p className="text-caption text-fg-muted">{TEXT.queue.next(sentence(label(item.actionOwner)), humanise(item.nextAction))}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-body text-fg">{item.title}</p>
                      <p className="text-caption text-fg-muted">
                        {sentence(label(item.route))}
                        {item.studentDueAt ? ` · ${TEXT.queue.due(formatDate(item.studentDueAt))}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <CycleStatus value={item.status} />
                      {item.attention !== 'normal' && <StatusBadge tone={item.attention === 'overdue' ? 'danger' : 'warning'}>{humanise(item.attention)}</StatusBadge>}
                    </div>
                    <Link to={cyclePath(item)} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}>
                      {TEXT.cycle.open}
                    </Link>
                  </Card>
                </li>
              ))}
            </ul>
          );
        }}
      </QueryView>
    </div>
  );
}

// ---------------------------------------------------------------- cycle page

/** A confirm dialog around one cycle command, with shared pending, retry-key and error handling. */
function CommandButton({
  children,
  title,
  description,
  run,
  success,
  tone = 'info',
  variant = 'primary',
  disabled = false,
  body,
  onDone,
}: {
  children: ReactNode;
  title: string;
  description: string;
  run: (key: string) => Promise<unknown>;
  success: string;
  tone?: 'info' | 'warning';
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  body?: ReactNode;
  onDone: () => void;
}) {
  const toast = useToast();
  const retry = useRetryKey();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const confirm = async () => {
    setPending(true);
    try {
      await run(retry.keyFor(title));
      retry.done();
      setOpen(false);
      toast.success(success);
      onDone();
    } catch (error) {
      setOpen(false);
      toast.error(title, errorText(error));
      if (error instanceof ApiError && error.status === 409) onDone();
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)}>
        {children}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void confirm()}
        pending={pending}
        confirmDisabled={disabled}
        tone={tone === 'warning' ? 'warning' : 'info'}
        icon={tone === 'warning' ? 'warning' : 'sliders'}
        title={title}
        description={description}
        confirmLabel={TEXT.actions.confirm}
      >
        {body}
      </ConfirmDialog>
    </>
  );
}

function RouteBody({ route, setRoute, mapped, deadlines }: { route: string; setRoute: (value: 'internal_verification' | 'external_re_review') => void; mapped: string; deadlines: ReturnType<typeof useDeadlines> }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="type-caption text-fg-muted">
        {TEXT.actions.mapped}: {label(mapped)}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceCard title={TEXT.actions.internal} selected={route === 'internal_verification'} onSelect={() => setRoute('internal_verification')} />
        <ChoiceCard title={TEXT.actions.external} selected={route === 'external_re_review'} onSelect={() => setRoute('external_re_review')} />
      </div>
      {route === 'external_re_review' && <DeadlineFields deadlines={deadlines} />}
    </div>
  );
}

function ReplaceReReviewer({ institutionId, assignmentId, onDone }: { institutionId: string; assignmentId: string; onDone: () => void }) {
  const toast = useToast();
  const retry = useRetryKey();
  const deadlines = useDeadlines();
  const [choice, setChoice] = useState(EMPTY_CHOICE);
  const [reason, setReason] = useState('');
  const [pending, setPending] = useState(false);
  const ready = choiceValid(choice) && deadlines.value !== null && reason.trim() !== '';

  const submit = async () => {
    if (!ready || !deadlines.value) return;
    setPending(true);
    try {
      const assignment = await getAssignment(institutionId, assignmentId);
      await replaceReReviewer(institutionId, assignment, reason, choice, deadlines.value, retry.keyFor(JSON.stringify([assignment.revision, choice, reason, deadlines.value])));
      retry.done();
      toast.success(TEXT.actions.replaced);
      onDone();
    } catch (error) {
      toast.error(TEXT.actions.replaceReReviewer, errorText(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <div>
        <h2 className="text-body font-semibold text-fg">{TEXT.actions.replaceReReviewer}</h2>
        <p className="mt-1 text-caption text-fg-muted">{TEXT.actions.replaceReReviewerText}</p>
      </div>
      <ExaminerPicker institutionId={institutionId} value={choice} onChange={setChoice} />
      <DeadlineFields deadlines={deadlines} />
      <Textarea label={TEXT.actions.reason} hint={TEXT.actions.reasonHint} rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
      <div className="flex justify-end">
        <Button disabled={!ready} loading={pending} onClick={() => void submit()}>
          {TEXT.actions.confirm}
        </Button>
      </div>
    </Card>
  );
}

function CycleActions({ institutionId, cycle, onDone }: { institutionId: string; cycle: CorrectionCycle; onDone: () => void }) {
  const [route, setRoute] = useState<'internal_verification' | 'external_re_review'>(cycle.route === 'external_re_review' ? 'external_re_review' : 'internal_verification');
  const deadlines = useDeadlines();
  const [reason, setReason] = useState('');
  const external = cycle.externalAssignment;
  const canDispatch = Boolean(external) && (can(cycle, 'dispatch') || (external?.noticeStatus === null && !external.invitationSent));

  const buttons = [
    can(cycle, 'release') && (
      <CommandButton key="release" title={TEXT.actions.releaseTitle} description={TEXT.actions.releaseText} success={TEXT.actions.released} run={(key) => releaseCycle(institutionId, cycle, key)} onDone={onDone}>
        {TEXT.actions.release}
      </CommandButton>
    ),
    can(cycle, 'route') && (
      <CommandButton
        key="route"
        title={TEXT.actions.routeTitle}
        description={TEXT.actions.routeText}
        success={TEXT.actions.routed}
        disabled={route === 'external_re_review' && !deadlines.value}
        run={(key) => routeCycle(institutionId, cycle, route, deadlines.value, key)}
        body={<RouteBody route={route} setRoute={setRoute} mapped={cycle.route} deadlines={deadlines} />}
        onDone={onDone}
      >
        {TEXT.actions.route}
      </CommandButton>
    ),
    canDispatch && external && (
      <CommandButton key="dispatch" title={TEXT.actions.dispatchReReview} description={TEXT.actions.dispatchReReviewText} success={TEXT.actions.reReviewSent} run={(key) => dispatchReReview(institutionId, external.assignmentId, key)} onDone={onDone}>
        {TEXT.actions.dispatchReReview}
      </CommandButton>
    ),
    can(cycle, 'clear') && (
      <CommandButton key="clear" title={TEXT.actions.clearTitle} description={TEXT.actions.clearText} success={TEXT.actions.cleared} run={(key) => clearCycle(institutionId, cycle, key)} onDone={onDone}>
        {TEXT.actions.clear}
      </CommandButton>
    ),
    can(cycle, 'supersede') && (
      <CommandButton
        key="supersede"
        variant="secondary"
        tone="warning"
        title={TEXT.actions.supersedeTitle}
        description={TEXT.actions.supersedeText}
        success={TEXT.actions.superseded}
        disabled={reason.trim() === ''}
        run={(key) => supersedeCycle(institutionId, cycle, reason, key)}
        body={<Textarea label={TEXT.actions.reason} hint={TEXT.actions.reasonHint} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />}
        onDone={onDone}
      >
        {TEXT.actions.supersede}
      </CommandButton>
    ),
  ].filter(Boolean);

  return (
    <>
      <Card padding="lg" className="flex flex-col gap-3">
        <h2 className="text-body font-semibold text-fg">{TEXT.cycle.actions}</h2>
        {buttons.length > 0 ? <div className="flex flex-wrap gap-3">{buttons}</div> : <p className="text-caption text-fg-muted">{TEXT.cycle.noActions}</p>}
      </Card>
      {external?.status === 'declined' && <ReplaceReReviewer institutionId={institutionId} assignmentId={external.assignmentId} onDone={onDone} />}
    </>
  );
}

function CycleBody({ institutionId, cycle, onDone }: { institutionId: string; cycle: CorrectionCycle; onDone: () => void }) {
  const download = useFileDownload();
  const external = cycle.externalAssignment;
  return (
    <>
      <Card padding="lg" className="flex flex-col gap-4">
        <DescriptionList
          items={[
            { label: TEXT.cycle.route, value: sentence(label(cycle.route)) },
            { label: TEXT.cycle.owner, value: `${sentence(label(cycle.actionOwner))} · ${humanise(cycle.nextAction)}` },
            { label: TEXT.cycle.studentDue, value: cycle.studentDueAt ? formatDate(cycle.studentDueAt) : '—' },
            { label: TEXT.cycle.released, value: cycle.releasedAt ? formatDateTime(cycle.releasedAt) : TEXT.cycle.notReleased },
            { label: TEXT.cycle.reportVisible, value: cycle.fullReportVisible ? TEXT.cycle.yes : TEXT.cycle.no },
          ]}
        />
      </Card>
      <CycleActions institutionId={institutionId} cycle={cycle} onDone={onDone} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card padding="lg" className="flex flex-col gap-3">
          <h2 className="text-body font-semibold text-fg">{TEXT.cycle.instructions}</h2>
          <p className="whitespace-pre-line text-body text-fg">{cycle.instructions}</p>
          {cycle.items.length > 0 && (
            <>
              <h3 className="type-label text-fg">{TEXT.cycle.items}</h3>
              <ol className="flex list-decimal flex-col gap-2 pl-5">
                {cycle.items.map((item) => (
                  <li key={item} className="text-body text-fg">
                    {item}
                  </li>
                ))}
              </ol>
            </>
          )}
        </Card>
        <Card padding="lg" className="flex flex-col gap-3">
          <h2 className="text-body font-semibold text-fg">{TEXT.cycle.submissions}</h2>
          {cycle.submissions.length === 0 ? (
            <p className="text-caption text-fg-muted">{TEXT.cycle.noSubmissions}</p>
          ) : (
            cycle.submissions.map((submission) => (
              <div key={submission.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3 py-2">
                <span className="text-caption text-fg">{TEXT.cycle.submitted(submission.versionNumber, formatDateTime(submission.submittedAt))}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon="download"
                  onClick={() => download({ name: `Version ${submission.versionNumber}`, sizeBytes: 0, uploadedAt: submission.submittedAt, downloadPath: correctedVersionPath(cycle.id, submission.id) })}
                >
                  {TEXT.cycle.open}
                </Button>
              </div>
            ))
          )}
          {cycle.verifications.length > 0 && (
            <>
              <h3 className="type-label text-fg">{TEXT.cycle.verifications}</h3>
              {cycle.verifications.map((verification, index) => (
                <div key={verification.id ?? index} className="flex flex-wrap items-center justify-between gap-2">
                  <CycleStatus value={verification.status} />
                  {verification.reason && <span className="text-caption text-fg-muted">{verification.reason}</span>}
                </div>
              ))}
            </>
          )}
          {external && (
            <>
              <h3 className="type-label text-fg">{TEXT.cycle.reReview}</h3>
              <DescriptionList
                items={[
                  { label: TEXT.cycle.route, value: <CycleStatus value={external.status} /> },
                  { label: TEXT.cycle.handoff, value: label(external.handoffMode) },
                  { label: TEXT.cycle.notice, value: external.noticeStatus ? humanise(external.noticeStatus) : '—' },
                  { label: TEXT.cycle.invitationSent, value: external.invitationSent ? TEXT.cycle.yes : TEXT.cycle.no },
                ]}
              />
            </>
          )}
        </Card>
      </div>
      {cycle.history.length > 0 && (
        <Card padding="lg" className="flex flex-col gap-2">
          <h2 className="text-body font-semibold text-fg">{TEXT.cycle.history}</h2>
          <ul className="flex flex-col gap-2">
            {cycle.history.map((entry, index) => (
              <li key={`${entry.action}-${entry.createdAt}-${index}`} className="text-caption text-fg-muted">
                <span className="text-fg">{sentence(humanise(entry.action))}</span> · {formatDateTime(entry.createdAt)}
                {entry.reason ? ` · ${entry.reason}` : ''}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

export function GraduateSchoolCorrectionCycleOperations({ cycleId }: { caseId: string; cycleId: string }) {
  const institutionId = useInstitutionId();
  const cycle = useQuery(`correction-cycle:${institutionId}:${cycleId}`, () => getCycle(institutionId, cycleId), subscribe);

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.cycle.title}
        description={cycle.data ? `${cycle.data.studentName} · ${cycle.data.title}` : undefined}
        breadcrumbs={[{ label: TEXT.queue.title, to: P.correctionCycles }, { label: cycle.data?.studentName ?? TEXT.cycle.title }]}
        actions={cycle.data ? <CycleStatus value={cycle.data.status} /> : undefined}
      />
      {isMissing(cycle.error) ? (
        <NotFound />
      ) : (
        <QueryView query={cycle} loading={<SkeletonDetail />} error={{ title: TEXT.cycle.loadError }}>
          {(data) => <CycleBody institutionId={institutionId} cycle={data} onDone={cycle.refetch} />}
        </QueryView>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- decision after a report

function NewCycleForm({ institutionId, caseId, reportId, onCreated }: { institutionId: string; caseId: string; reportId: string; onCreated: (cycle: CorrectionCycle) => void }) {
  const toast = useToast();
  const retry = useRetryKey();
  const [instructions, setInstructions] = useState('');
  const [items, setItems] = useState('');
  const [due, setDue] = useState('');
  const [pending, setPending] = useState(false);

  const submit = async () => {
    if (!instructions.trim()) {
      toast.warning(TEXT.decision.openCycle, TEXT.decision.instructionsRequired);
      return;
    }
    setPending(true);
    const input = { instructions, items: items.split('\n'), studentDueAt: due ? endOfDay(due) : null };
    try {
      const researchCase = await getResearchCase(caseId);
      const created = await createCycle(institutionId, caseId, reportId, researchCase.revision, input, retry.keyFor(JSON.stringify([reportId, input])));
      retry.done();
      toast.success(TEXT.decision.created);
      onCreated(created);
    } catch (error) {
      toast.error(TEXT.decision.openCycle, errorText(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="type-label text-fg">{TEXT.decision.openCycle}</h3>
        <p className="mt-1 text-caption text-fg-muted">{TEXT.decision.openCycleText}</p>
      </div>
      <Textarea label={TEXT.decision.instructions} rows={4} value={instructions} onChange={(e) => setInstructions(e.target.value)} />
      <Textarea label={TEXT.decision.items} rows={4} value={items} onChange={(e) => setItems(e.target.value)} />
      <Input label={TEXT.decision.studentDue} type="date" size="md" min={dateInput(1)} value={due} onChange={(e) => setDue(e.target.value)} containerClassName="max-w-xs" />
      <div className="flex justify-end">
        <Button loading={pending} onClick={() => void submit()}>
          {TEXT.decision.create}
        </Button>
      </div>
    </div>
  );
}

function DefenseClearance({ institutionId, caseId, report, onDone }: { institutionId: string; caseId: string; report: ExternalReport; onDone: () => void }) {
  const [reason, setReason] = useState('');
  return (
    <div className="flex flex-col gap-3 border-t border-border pt-4">
      <div>
        <h3 className="type-label text-fg">{TEXT.decision.clearance}</h3>
        <p className="mt-1 text-caption text-fg-muted">{TEXT.decision.clearanceText}</p>
      </div>
      <div>
        <CommandButton
          variant="secondary"
          tone="warning"
          title={TEXT.decision.clearanceTitle}
          description={TEXT.decision.clearanceText}
          success={TEXT.decision.cleared}
          disabled={reason.trim() === ''}
          run={async (key) => {
            const researchCase = await getResearchCase(caseId);
            return recordDefenseClearance(institutionId, caseId, researchCase.revision, report.id, report.versionId, reason, key);
          }}
          body={<Textarea label={TEXT.actions.reason} hint={TEXT.actions.reasonHint} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />}
          onDone={onDone}
        >
          {TEXT.decision.clearanceAction}
        </CommandButton>
      </div>
    </div>
  );
}

/** Shown under an active external report: open a correction cycle or clear the case for defense. */
export function ReportDecision({ caseId, report }: { caseId: string; report: ExternalReport }) {
  const institutionId = useInstitutionId();
  const preview = useQuery(`routing-preview:${institutionId}:${report.id}`, () => getRoutingPreview(institutionId, caseId, report.id), subscribe);
  const cycles = useQuery(`correction-cycles:${institutionId}:case:${caseId}`, () => listCycles(institutionId, { caseId }), subscribe);
  const [created, setCreated] = useState<CorrectionCycle | null>(null);

  const refresh = () => {
    preview.refetch();
    cycles.refetch();
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4 border-info/20">
      <h2 className="text-body font-semibold text-fg">{TEXT.decision.title}</h2>
      <QueryView query={preview} loading={<p className="text-caption text-fg-muted">{TEXT.decision.loading}</p>}>
        {(data) => (
          <>
            <Panel tone={data.status === 'resolved' ? 'info' : 'warning'} size="sm" icon>
              {data.status === 'resolved' ? TEXT.decision.resolved(label(data.route)) : data.status === 'unresolved' ? TEXT.decision.unresolved : (data.reason ?? TEXT.decision.unavailable)}
            </Panel>
            {created ? (
              <Link to={cyclePath(created)} className={buttonClasses({ variant: 'primary', size: 'sm', className: 'self-start' })}>
                {TEXT.cycle.open}
              </Link>
            ) : (
              data.status === 'resolved' && <NewCycleForm institutionId={institutionId} caseId={caseId} reportId={report.id} onCreated={(cycle) => {
                setCreated(cycle);
                refresh();
              }} />
            )}
          </>
        )}
      </QueryView>
      <DefenseClearance institutionId={institutionId} caseId={caseId} report={report} onDone={refresh} />
      {cycles.data && cycles.data.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <h3 className="type-label text-fg">{TEXT.decision.existing}</h3>
          {cycles.data.map((item) => (
            <Link key={item.id} to={cyclePath(item)} className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 hover:border-border-strong">
              <span className="text-caption text-fg">{sentence(label(item.route))} · {formatDate(item.createdAt)}</span>
              <CycleStatus value={item.status} />
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
}
