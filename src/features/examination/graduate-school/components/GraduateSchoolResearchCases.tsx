import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import {
  approveResearchTitleProposal,
  createResearchCase,
  requestResearchTitleChanges,
} from '../api/researchCasesApi';
import { Button, Card, Input, PageHeader, Select, StatusBadge, Textarea, buttonClasses, type BadgeTone } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { useGraduateSchoolStudents } from '../hooks/useGraduateSchoolStudents';
import { useGraduateSchoolWorkflow } from '../hooks/useGraduateSchoolWorkflow';
import { WORKFLOW_TEXT as TEXT } from '../content/workflows';
import type { GraduateSchoolCase, WorkflowAttention } from '../types/workflows';
import { useResearchCase } from '../hooks/useResearchCase';
import { useResearchCaseTimeline } from '../hooks/useResearchCaseTimeline';
import { useResearchCaseTitle } from '../hooks/useResearchCaseTitle';
import { useResearchTitleHistory } from '../hooks/useResearchTitleHistory';

const attentionTone: Record<WorkflowAttention, BadgeTone> = {
  Normal: 'neutral',
  'Due soon': 'warning',
  Overdue: 'danger',
  'Manual attention': 'warning',
  'Action required': 'info',
};

const apiAttentionTone: Record<string, BadgeTone> = {
  normal: 'neutral',
  due_soon: 'warning',
  overdue: 'danger',
  action_required: 'info',
};

const notFound = (message: string) => (
  <Card padding="lg" className="flex flex-col items-start gap-4">
    <p className="text-body text-fg-muted">{message}</p>
    <Link to={PATHS.graduateSchool.researchCases} className={buttonClasses({ variant: 'secondary' })}>
      {TEXT.cases.open}
    </Link>
  </Card>
);

export function GraduateSchoolResearchCases() {
  const { cases } = useGraduateSchoolWorkflow();
  const [query, setQuery] = useState('');
  const filtered = cases.filter((item) =>
    `${item.id} ${item.student} ${item.title}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.cases.title} description={TEXT.cases.description} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          aria-label={TEXT.cases.search}
          placeholder={TEXT.cases.search}
          leftIcon="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          containerClassName="flex-1"
        />
        <Link
          to={PATHS.graduateSchool.activateResearchCase}
          className={buttonClasses({ variant: 'primary', size: 'sm' })}
        >
          {TEXT.cases.activate}
        </Link>
      </div>
      {filtered.length ? (
        <ul className="flex flex-col gap-4">
          {filtered.map((item) => (
            <li key={item.id}>
              <ResearchCaseRow item={item} />
            </li>
          ))}
        </ul>
      ) : (
        <Card padding="lg">
          <p className="text-body text-fg-muted">{TEXT.cases.empty}</p>
        </Card>
      )}
    </div>
  );
}

function ResearchCaseRow({ item }: { item: GraduateSchoolCase }) {
  return (
    <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(10rem,1fr)_minmax(10rem,1.15fr)_minmax(8rem,1fr)_minmax(8rem,auto)_7.5rem] md:items-center">
      <div className="min-w-0">
        <p className="text-micro text-fg-muted">{item.id}</p>
        <h2 className="mt-2 truncate text-body font-semibold text-fg">{item.student}</h2>
      </div>
      <div className="min-w-0">
        <p className="text-body text-fg">{item.stage}</p>
        <p className="mt-1 text-caption text-fg-muted">Owner: {item.owner}</p>
      </div>
      <StatusBadge tone={attentionTone[item.attention]}>{item.attention}</StatusBadge>
      <p className="text-caption text-fg-muted">{item.programme}</p>
      <Link
        to={buildPath(PATHS.graduateSchool.researchCase, { caseId: item.id })}
        className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
      >
        {TEXT.cases.open}
      </Link>
    </Card>
  );
}

export function GraduateSchoolResearchCaseDetail({ caseId }: { caseId: string }) {
  const timeline = useResearchCaseTimeline(caseId);
  const detail = useResearchCase(caseId);
  const title = useResearchCaseTitle(caseId);
  const toast = useToast();
  const [titleComment, setTitleComment] = useState('');
  const [titleWritePending, setTitleWritePending] = useState(false);
  const titleRetry = useRef<{ fingerprint: string; key: string } | null>(null);
  const [historyPagination, setHistoryPagination] = useState<{
    caseId: string;
    cursors: (string | undefined)[];
    index: number;
  }>({
    caseId,
    cursors: [undefined],
    index: 0,
  });
  const activeHistoryPagination = historyPagination.caseId === caseId
    ? historyPagination
    : { caseId, cursors: [undefined], index: 0 };
  const historyCursor = activeHistoryPagination.cursors[activeHistoryPagination.index];
  const titleHistory = useResearchTitleHistory(caseId, historyCursor);
  const { cases } = useGraduateSchoolWorkflow();
  const item = cases.find((researchCase) => researchCase.id === caseId);
  const runTitleWrite = async (proposalId: string, comment?: string) => {
    if (!title.data || titleWritePending) return;
    const command = comment === undefined
      ? { type: 'approve', caseId, proposalId, expectedRevision: title.data.caseRevision }
      : { type: 'request_changes', caseId, proposalId, expectedRevision: title.data.caseRevision, comment: comment.trim() };
    const fingerprint = JSON.stringify(command);
    if (titleRetry.current?.fingerprint !== fingerprint) {
      titleRetry.current = { fingerprint, key: crypto.randomUUID() };
    }
    const idempotencyKey = titleRetry.current?.key;
    if (!idempotencyKey) return;
    setTitleWritePending(true);
    try {
      if (comment === undefined) {
        await approveResearchTitleProposal(caseId, proposalId, { expectedRevision: title.data.caseRevision }, idempotencyKey);
        toast.success('Title proposal approved');
      } else {
        await requestResearchTitleChanges(
          caseId,
          proposalId,
          { expectedRevision: title.data.caseRevision, comment: comment.trim() },
          idempotencyKey,
        );
        setTitleComment('');
        toast.success('Changes requested');
      }
      titleRetry.current = null;
      title.refetch();
      titleHistory.refetch();
    } catch (error) {
      toast.error('Could not update title proposal', error instanceof Error ? error.message : undefined);
    } finally {
      setTitleWritePending(false);
    }
  };
  if (detail.status === 'loading') {
    return <Card padding="lg"><p>Loading research case…</p></Card>;
  }

  if (!detail.data) {
    return notFound('Research case not found or unavailable.');
  }

  const researchCase = detail.data;
  const latestProposalId = title.data?.latestProposal?.id;

  const validationPath = buildPath(PATHS.graduateSchool.vettingCase, { caseId });
  const dispatchPath = buildPath(PATHS.graduateSchool.externalDispatchDetail, { caseId });
  const correctionPath = buildPath(PATHS.graduateSchool.correctionCycle, { caseId, cycleId: 1 });
  const clearancePath = buildPath(PATHS.graduateSchool.correctionClearance, { caseId });
  const approvalPath = buildPath(PATHS.graduateSchool.finalApproval, { caseId });
  const reportPath = buildPath(PATHS.graduateSchool.externalReport, { caseId });
  const assignSupervisorsPath = buildPath(PATHS.graduateSchool.assignSupervisors, { caseId });

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={item?.student ?? `Research case ${researchCase.id.slice(0, 8)}`}
        description={item ? `${item.programme} · ${researchCase.id}` : `Enrolment ${researchCase.enrolmentId}`}
        breadcrumbs={[{ label: TEXT.cases.title, to: PATHS.graduateSchool.researchCases }, { label: researchCase.id }]}
        actions={<StatusBadge tone={apiAttentionTone[researchCase.attention] ?? 'neutral'}>{researchCase.currentStage}</StatusBadge>}
      />
      <Card padding="lg">
        <p className="text-micro font-medium text-fg-muted uppercase">Research title</p>
        {title.status === 'loading' ? (
          <p className="mt-2 text-body text-fg-muted">Loading title…</p>
        ) : title.error ? (
          <p className="mt-2 text-body text-danger">{title.error.message}</p>
        ) : title.data ? (
          <>
            <h2 className="mt-2 text-section font-semibold text-fg">
              {title.data.currentApprovedTitle ?? `No approved title (${title.data.titleState})`}
            </h2>
            <p className="mt-2 text-caption text-fg-muted">
              Case revision {title.data.caseRevision}
              {title.data.availableActions.length > 0 ? ` · Available: ${title.data.availableActions.join(', ')}` : ''}
            </p>
            {title.data.latestProposal && (
              <p className="mt-2 text-body text-fg-muted">
                Latest proposal: {title.data.latestProposal.title} · {title.data.latestProposal.status}
              </p>
            )}
            {title.data.latestProposal?.status === 'submitted' && (
              <div className="mt-4 flex flex-col gap-3">
                {title.data.availableActions.includes('approve_title_proposal') && (
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={titleWritePending}
                    onClick={() => {
                      if (latestProposalId) void runTitleWrite(latestProposalId);
                    }}
                  >
                    {titleWritePending ? 'Saving…' : 'Approve title proposal'}
                  </Button>
                )}
                {title.data.availableActions.includes('request_title_changes') && (
                  <div className="flex flex-col gap-2 sm:max-w-xl">
                    <Textarea
                      label="Feedback for the student"
                      value={titleComment}
                      onChange={(event) => setTitleComment(event.target.value)}
                      rows={3}
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={titleWritePending || !titleComment.trim()}
                      onClick={() => {
                        if (latestProposalId) void runTitleWrite(latestProposalId, titleComment);
                      }}
                    >
                      Request title changes
                    </Button>
                  </div>
                )}
              </div>
            )}
            {title.data.latestAmendment && (
              <p className="mt-2 text-body text-fg-muted">
                Latest amendment: {title.data.latestAmendment.proposedTitle} · {title.data.latestAmendment.status}
              </p>
            )}
            <div className="mt-5 border-t border-border pt-4">
              <h3 className="text-body font-semibold text-fg">Title history</h3>
              {titleHistory.status === 'loading' ? (
                <p className="mt-2 text-body text-fg-muted">Loading title history…</p>
              ) : titleHistory.error ? (
                <p className="mt-2 text-body text-danger">{titleHistory.error.message}</p>
              ) : titleHistory.data && titleHistory.data.items.length > 0 ? (
                <>
                  <ol className="mt-3 flex flex-col gap-3">
                    {titleHistory.data.items.map((event) => (
                      <li key={event.id} className="grid gap-1 sm:grid-cols-[10rem_1fr]">
                        <span className="text-caption text-fg-muted">
                          {new Date(event.createdAt).toLocaleString()}
                        </span>
                        <span className="text-body text-fg">
                          {event.kind.replaceAll('_', ' ')} · {event.title}
                          {event.reason ? ` — ${event.reason}` : ''}
                        </span>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-4 flex gap-2">
                    {activeHistoryPagination.index > 0 && (
                      <button
                        type="button"
                        className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                        onClick={() => setHistoryPagination((current) => ({
                          ...current,
                          index: Math.max(0, current.index - 1),
                        }))}
                      >
                        Previous
                      </button>
                    )}
                    {titleHistory.data.page.hasNextPage && titleHistory.data.page.nextCursor && (
                      <button
                        type="button"
                        className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                        onClick={() => {
                          const nextCursor = titleHistory.data?.page.nextCursor;
                          if (!nextCursor) return;
                          setHistoryPagination((current) => {
                            const active = current.caseId === caseId
                              ? current
                              : { caseId, cursors: [undefined], index: 0 };
                            return {
                              caseId,
                              cursors: [...active.cursors.slice(0, active.index + 1), nextCursor],
                              index: active.index + 1,
                            };
                          });
                        }}
                      >
                        Next
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p className="mt-2 text-body text-fg-muted">No title history yet.</p>
              )}
            </div>
          </>
        ) : (
          <p className="mt-2 text-body text-fg-muted">No title information available.</p>
        )}
        <p className="mt-4 text-body font-medium text-fg">Current action owner: {researchCase.actionOwner}</p>
        <p className="mt-2 text-caption text-primary">Next action: {researchCase.nextAction}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to={validationPath} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            {TEXT.validation.title}
          </Link>
          <Link to={dispatchPath} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            {TEXT.dispatch.title}
          </Link>
          <Link to={assignSupervisorsPath} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            Assign supervisors
          </Link>
          <Link to={reportPath} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            {TEXT.cases.processReport}
          </Link>
        </div>
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        <StageCard label="Submission" value="Examination Copy v1" detail="Validated · dispatched 22 Oct" tone="success" />
        <StageCard label="External review" value="Report received" detail="Submitted 6 Nov 2026" tone="success" />
        <StageCard label="Corrections" value="Not started" detail="Route not yet selected" tone="warning" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(16rem,0.9fr)]">
        <Card padding="lg">
          <h2 className="mb-5 text-body font-semibold text-fg">{TEXT.cases.overview}</h2>
          {timeline.status === 'loading' ? (
            <p className="text-body text-fg-muted">Loading timeline…</p>
          ) : timeline.error ? (
            <p className="text-body text-danger">{timeline.error.message}</p>
          ) : timeline.data && timeline.data.items.length > 0 ? (
            <ol className="flex flex-col gap-4">
              {timeline.data.items.map((event) => (
                <li key={event.id} className="grid gap-2 sm:grid-cols-[10rem_1fr]">
                  <span className="text-caption text-fg-muted">
                    {new Date(event.createdAt).toLocaleString()}
                  </span>
                  <span className="text-body text-fg">
                    {event.action.replaceAll('_', ' ')} · {event.actorRole.replaceAll('_', ' ')}
                    {event.reason ? ` — ${event.reason}` : ''}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-body text-fg-muted">No timeline events yet.</p>
          )}
        </Card>
        <Card padding="lg">
          <h2 className="mb-4 text-body font-semibold text-fg">{TEXT.cases.operations}</h2>
          <div className="flex flex-col gap-3">
            {[
              { label: TEXT.cases.processReport, to: reportPath },
              { label: TEXT.cases.viewVersions, to: validationPath },
              { label: TEXT.cases.viewAssignments, to: dispatchPath },
              { label: TEXT.cases.viewDispatch, to: dispatchPath },
              { label: TEXT.cases.viewCorrections, to: correctionPath },
              { label: TEXT.correction.clearanceTitle, to: clearancePath },
              { label: TEXT.finalApproval.title, to: approvalPath },
            ].map(({ label, to }) => (
              <Link key={label} to={to} className="text-caption font-medium text-primary hover:text-primary-hover">
                {label}
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function StageCard({ label, value, detail, tone }: { label: string; value: string; detail: string; tone: BadgeTone }) {
  return (
    <Card padding="md" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-caption text-fg-muted">{label}</p>
        <StatusBadge tone={tone}>{tone === 'success' ? 'Complete' : 'Pending'}</StatusBadge>
      </div>
      <h2 className="text-body font-semibold text-fg">{value}</h2>
      <p className="text-caption text-fg-muted">{detail}</p>
    </Card>
  );
}

export function GraduateSchoolActivateResearchCase() {
  const students = useGraduateSchoolStudents();
  const workflow = useGraduateSchoolWorkflow();
  const navigate = useNavigate();
  const toast = useToast();
  const eligibleEnrolments = students.flatMap((student) =>
    student.enrolments
      .filter((enrolment) => enrolment.status === 'Active')
      .map((enrolment) => ({
        value: `${student.id}:${enrolment.id}`,
        label: `${student.name} · ${student.studentIdentifier} · ${enrolment.programme}`,
        student,
        enrolment,
      })),
  );
  const [selectedValue, setSelectedValue] = useState('');
  const selected = eligibleEnrolments.find((item) => item.value === selectedValue);
  const [startDate, setStartDate] = useState('2026-11-09');
  const [academicYear, setAcademicYear] = useState('2026/2027');
  const [stage, setStage] = useState('Research case active');
  const [owner, setOwner] = useState('Student + internal supervisors');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [retry, setRetry] = useState<{ enrolmentId: string; idempotencyKey: string } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || isSubmitting) return;

    const enrolmentId = selected.enrolment.id;
    const idempotencyKey = retry?.enrolmentId === enrolmentId ? retry.idempotencyKey : crypto.randomUUID();
    setRetry({ enrolmentId, idempotencyKey });
    setIsSubmitting(true);

    try {
      const result = await createResearchCase({ enrolmentId }, idempotencyKey);
      setRetry(null);
      toast.success(TEXT.activate.success, `${selected.student.name} · ${result.id}`);
      void navigate(buildPath(PATHS.graduateSchool.researchCase, { caseId: result.id }));
    } catch (error) {
      toast.error(
        'Could not open research case',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.activate.title} description={TEXT.activate.description} />
      <Card padding="lg" className="border-info/20 bg-info-soft">
        {selected ? (
          <>
            <h2 className="text-body font-semibold text-info">
              {selected.enrolment.programme} · {academicYear}
            </h2>
            <p className="mt-2 text-body text-fg">
              {selected.student.name} · {selected.enrolment.indexNumber} · enrolment active
            </p>
          </>
        ) : (
          <p className="text-body text-info">{TEXT.activate.context}</p>
        )}
      </Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Card padding="lg">
          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              label={TEXT.activate.enrolment}
              options={[
                { value: '', label: TEXT.activate.student },
                ...eligibleEnrolments.map(({ value, label }) => ({ value, label })),
              ]}
              value={selectedValue}
              onChange={(event) => setSelectedValue(event.target.value)}
              required
            />
            <Input label={TEXT.activate.startDate} type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required />
            <Input label={TEXT.activate.academicYear} value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} required />
            <Select
              label={TEXT.activate.stage}
              options={[
                { value: 'Research case active', label: 'Research case active' },
                { value: 'Research title', label: 'Research title' },
              ]}
              value={stage}
              onChange={(event) => setStage(event.target.value)}
              required
            />
            <Select
              label={TEXT.activate.owner}
              options={[
                { value: 'Student + internal supervisors', label: 'Student + internal supervisors' },
                { value: 'Graduate School', label: 'Graduate School' },
              ]}
              value={owner}
              onChange={(event) => setOwner(event.target.value)}
              required
            />
            <Input label={TEXT.activate.note} placeholder="Optional operational note" value={note} onChange={(event) => setNote(event.target.value)} />
          </div>
        </Card>
        <div className="flex flex-wrap justify-end gap-3">
          <Link to={PATHS.graduateSchool.researchCases} className={buttonClasses({ variant: 'secondary' })}>
            {TEXT.activate.cancel}
          </Link>
          <Button type="submit" disabled={!selected || !workflow.cases || isSubmitting}>
            {TEXT.activate.activate}
          </Button>
        </div>
      </form>
    </div>
  );
}
