import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import {
  actionOwnerLabel,
  attentionLabel,
  attentionTone,
  CASE_STAGES,
  nextActionLabel,
  stageLabel,
  stageTone,
  titleStateLabel,
} from '@/shared/components/lifecycle';
import { Button, Card, EmptyState, Input, PageHeader, QueryView, Select, StatusBadge, Textarea, buttonClasses, type BadgeTone } from '@/shared/components/ui';
import { useAccess } from '@/shared/hooks/useAccess';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/utils/cn';
import type { CaseListItem } from '../api/casesApi';
import {
  approveResearchTitleProposal,
  createResearchCase,
  requestResearchTitleChanges,
} from '../api/researchCasesApi';
import { CASES_TEXT } from '../content/cases';
import { WORKFLOW_TEXT as TEXT } from '../content/workflows';
import { useCaseSummary, useResearchCases } from '../hooks/useCases';
import { useResearchCase } from '../hooks/useResearchCase';
import { useResearchCaseTimeline } from '../hooks/useResearchCaseTimeline';
import { useResearchCaseTitle } from '../hooks/useResearchCaseTitle';
import { useResearchTitleHistory } from '../hooks/useResearchTitleHistory';
import { useEnrolmentsWithoutCase, useInstitutionId } from '../hooks/useStudents';
import { listCycles } from '../api/correctionsApi';
import { useQuery } from '@/shared/hooks/useQuery';
import { GS_ACCESS } from '@/app/layouts/menus/access';
import { CaseSupervisorsPanel } from './CaseSupervisorsPanel';

const ACTION_OWNERS = [
  'graduate_school',
  'student',
  'primary_supervisor',
  'internal_supervisors',
  'academic_final_approver',
  'repository_officer',
] as const;

const DOT: Record<BadgeTone, string> = {
  neutral: 'bg-neutral',
  info: 'bg-info',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
};

/** Waits until typing pauses before searching. */
function useDebounced(value: string, delay = 300): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

const notFound = (message: string) => (
  <Card padding="lg" className="flex flex-col items-start gap-4">
    <p className="text-body text-fg-muted">{message}</p>
    <Link to={PATHS.graduateSchool.researchCases} className={buttonClasses({ variant: 'secondary' })}>
      {TEXT.cases.open}
    </Link>
  </Card>
);

export function GraduateSchoolResearchCases() {
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('');
  const [attention, setAttention] = useState('');
  const [owner, setOwner] = useState('');
  const search = useDebounced(query);
  const access = useAccess();
  const canOpen = access.hasRole('graduate_school_admin', 'graduate_school_staff');
  const cases = useResearchCases({ q: search, stage, attention, actionOwner: owner });
  const filtered = Boolean(search || stage || attention || owner);

  const clear = () => {
    setQuery('');
    setStage('');
    setAttention('');
    setOwner('');
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={CASES_TEXT.title}
        description={CASES_TEXT.description}
        actions={
          canOpen ? (
            <Link to={PATHS.graduateSchool.activateResearchCase} className={buttonClasses({ variant: 'primary', size: 'sm' })}>
              {CASES_TEXT.activate}
            </Link>
          ) : undefined
        }
      />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(16rem,1fr)_repeat(3,minmax(10rem,auto))]">
        <Input
          aria-label={CASES_TEXT.search}
          placeholder={CASES_TEXT.search}
          leftIcon="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Select
          aria-label={CASES_TEXT.stage}
          options={[{ value: '', label: `${CASES_TEXT.stage} · ${CASES_TEXT.all}` }, ...CASE_STAGES.map((value) => ({ value, label: stageLabel(value) }))]}
          value={stage}
          onChange={(event) => setStage(event.target.value)}
        />
        <Select
          aria-label={CASES_TEXT.attention}
          options={[
            { value: '', label: `${CASES_TEXT.attention} · ${CASES_TEXT.all}` },
            { value: 'normal', label: attentionLabel('normal') },
            { value: 'needs_attention', label: attentionLabel('needs_attention') },
          ]}
          value={attention}
          onChange={(event) => setAttention(event.target.value)}
        />
        <Select
          aria-label={CASES_TEXT.owner}
          options={[
            { value: '', label: `${CASES_TEXT.owner} · ${CASES_TEXT.all}` },
            ...ACTION_OWNERS.map((value) => ({ value, label: actionOwnerLabel(value) })),
          ]}
          value={owner}
          onChange={(event) => setOwner(event.target.value)}
        />
      </div>
      <QueryView
        query={cases}
        error={{ title: CASES_TEXT.errorTitle }}
        isEmpty={(list) => list.length === 0}
        empty={
          filtered ? (
            <EmptyState filtered title={CASES_TEXT.emptyTitle} description={CASES_TEXT.emptyText} onClearFilters={clear} />
          ) : (
            <EmptyState icon="researchCases" title={CASES_TEXT.noneTitle} description={CASES_TEXT.noneText} />
          )
        }
      >
        {(list) => (
          <ul className="flex flex-col gap-4">
            {list.map((item) => (
              <li key={item.id}>
                <ResearchCaseRow item={item} />
              </li>
            ))}
          </ul>
        )}
      </QueryView>
    </div>
  );
}

function ResearchCaseRow({ item }: { item: CaseListItem }) {
  return (
    <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(10rem,1fr)_minmax(10rem,1.15fr)_minmax(8rem,auto)_minmax(8rem,1fr)_7.5rem] md:items-center">
      <div className="min-w-0">
        <p className="text-micro text-fg-muted">{CASES_TEXT.caseLabel(item.id)}</p>
        <h2 className="mt-1 truncate text-body font-semibold text-fg">{item.studentName}</h2>
        {item.currentApprovedTitle && <p className="mt-1 truncate text-caption text-fg-muted">{item.currentApprovedTitle}</p>}
      </div>
      <div className="min-w-0">
        <p className="text-body text-fg">{stageLabel(item.currentStage)}</p>
        <p className="mt-1 text-caption text-fg-muted">{CASES_TEXT.ownerLine(actionOwnerLabel(item.actionOwner))}</p>
      </div>
      <StatusBadge tone={attentionTone(item.attention)}>{attentionLabel(item.attention)}</StatusBadge>
      <p className="text-caption text-fg-muted">{item.programme}</p>
      <Link
        to={buildPath(PATHS.graduateSchool.researchCase, { caseId: item.id })}
        className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
      >
        {CASES_TEXT.open}
      </Link>
    </Card>
  );
}

export function GraduateSchoolResearchCaseDetail({ caseId }: { caseId: string }) {
  const timeline = useResearchCaseTimeline(caseId);
  const detail = useResearchCase(caseId);
  const title = useResearchCaseTitle(caseId);
  const toast = useToast();
  const access = useAccess();
  const institutionId = useInstitutionId();
  // This case's correction cycles, newest first, so the link opens a real cycle.
  const cycles = useQuery(`gs:case-cycles:${institutionId}:${caseId}`, () =>
    listCycles(institutionId, { caseId }).then((rows) => [...rows].sort((x, y) => y.createdAt.localeCompare(x.createdAt))),
  );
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
  const summary = useCaseSummary(caseId);
  const item = summary.data;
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
  const latestCycle = cycles.data?.[0];
  const correctionPath = latestCycle ? buildPath(PATHS.graduateSchool.correctionCycle, { caseId, cycleId: latestCycle.id }) : null;
  const clearancePath = buildPath(PATHS.graduateSchool.correctionClearance, { caseId });
  const approvalPath = buildPath(PATHS.graduateSchool.finalApproval, { caseId });
  const reportPath = buildPath(PATHS.graduateSchool.externalReport, { caseId });
  const assignSupervisorsPath = buildPath(PATHS.graduateSchool.assignSupervisors, { caseId });

  // Offer each action only at the stage it belongs to and to the roles that can take it.
  const stage = researchCase.currentStage;
  const at = (...stages: string[]) => stages.includes(stage);
  const role = (...keys: string[]) => !access.live || access.hasRole(...keys);
  const actions = [
    {
      label: 'Assign supervisors',
      to: assignSupervisorsPath,
      show: researchCase.nextAction === 'assign_supervisors' && role('graduate_school_admin', 'graduate_school_management', 'academic_coordinator'),
    },
    { label: TEXT.validation.title, to: validationPath, show: at('ready_for_graduate_school', 'graduate_school_processing') && role(...GS_ACCESS.submissionValidation) },
    {
      label: TEXT.dispatch.title,
      to: dispatchPath,
      show: at('awaiting_external_dispatch', 'external_invitation_pending', 'external_review_active', 'external_report_received') && role(...GS_ACCESS.externalExamination),
    },
    {
      label: TEXT.cases.processReport,
      to: reportPath,
      show: at('external_report_received', 'corrections_active', 'correction_internal_verification') && role(...GS_ACCESS.externalExamination),
    },
    { label: TEXT.cases.viewCorrections, to: correctionPath, show: Boolean(correctionPath) && role(...GS_ACCESS.corrections) },
    { label: TEXT.correction.clearanceTitle, to: clearancePath, show: at('post_defense_corrections') && role(...GS_ACCESS.corrections) },
    { label: TEXT.finalApproval.title, to: approvalPath, show: at('defense_completed', 'post_defense_corrections', 'closed') && role(...GS_ACCESS.finalApproval) },
  ].filter((item): item is { label: string; to: string; show: true } => item.show && Boolean(item.to));

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={item?.studentName ?? CASES_TEXT.caseLabel(researchCase.id)}
        description={item ? `${item.programme} · ${CASES_TEXT.caseLabel(researchCase.id)}` : CASES_TEXT.caseLabel(researchCase.id)}
        breadcrumbs={[{ label: CASES_TEXT.title, to: PATHS.graduateSchool.researchCases }, { label: item?.studentName ?? CASES_TEXT.caseLabel(researchCase.id) }]}
        actions={
          <div className="flex flex-wrap gap-2">
            <StatusBadge tone={stageTone(researchCase.currentStage)}>{stageLabel(researchCase.currentStage)}</StatusBadge>
            {researchCase.attention !== 'normal' && (
              <StatusBadge tone={attentionTone(researchCase.attention)}>{attentionLabel(researchCase.attention)}</StatusBadge>
            )}
          </div>
        }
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
        {actions.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {actions.map((action) => (
              <Link key={action.label} to={action.to} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                {action.label}
              </Link>
            ))}
          </div>
        )}
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        <StageCard label={CASES_TEXT.stageCard} value={stageLabel(researchCase.currentStage)} detail={CASES_TEXT.updated(new Date(researchCase.updatedAt).toLocaleDateString())} tone={stageTone(researchCase.currentStage)} />
        <StageCard label={CASES_TEXT.ownerCard} value={actionOwnerLabel(researchCase.actionOwner)} detail={titleStateLabel(researchCase.titleState)} tone="info" />
        <StageCard label={CASES_TEXT.nextCard} value={nextActionLabel(researchCase.nextAction)} detail={attentionLabel(researchCase.attention)} tone={attentionTone(researchCase.attention)} />
      </div>
      <CaseSupervisorsPanel caseId={caseId} />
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
            {actions.length === 0 ? (
              <p className="text-caption text-fg-muted">{CASES_TEXT.noActions}</p>
            ) : (
              actions.map(({ label, to }) => (
                <Link key={label} to={to} className="text-caption font-medium text-primary hover:text-primary-hover">
                  {label}
                </Link>
              ))
            )}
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
        <span aria-hidden="true" className={cn('size-2 rounded-full', DOT[tone])} />
      </div>
      <h2 className="text-body font-semibold text-fg">{value}</h2>
      <p className="text-caption text-fg-muted">{detail}</p>
    </Card>
  );
}

export function GraduateSchoolActivateResearchCase() {
  const enrolments = useEnrolmentsWithoutCase();
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const [selectedId, setSelectedId] = useState(params.get('enrolmentId') ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const retry = useRef<{ enrolmentId: string; key: string } | null>(null);
  const selected = enrolments.data?.find((item) => item.enrolmentId === selectedId);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || isSubmitting) return;
    if (retry.current?.enrolmentId !== selected.enrolmentId) {
      retry.current = { enrolmentId: selected.enrolmentId, key: crypto.randomUUID() };
    }
    setIsSubmitting(true);
    try {
      const result = await createResearchCase({ enrolmentId: selected.enrolmentId }, retry.current.key);
      retry.current = null;
      toast.success(CASES_TEXT.activated, selected.studentName);
      void navigate(buildPath(PATHS.graduateSchool.researchCase, { caseId: result.id }));
    } catch (error) {
      toast.error(CASES_TEXT.activateFailed, error instanceof Error ? error.message : undefined);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={CASES_TEXT.activateTitle}
        description={CASES_TEXT.activateDescription}
        breadcrumbs={[{ label: CASES_TEXT.title, to: PATHS.graduateSchool.researchCases }, { label: CASES_TEXT.activateTitle }]}
      />
      <QueryView query={enrolments}>
        {(list) =>
          list.length === 0 ? (
            <EmptyState
              icon="researchCases"
              title={CASES_TEXT.noEligible}
              action={
                <Link to={PATHS.graduateSchool.intake} className={buttonClasses({ variant: 'primary', size: 'sm' })}>
                  {CASES_TEXT.addEnrolment}
                </Link>
              }
            />
          ) : (
            <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-6">
              <Card padding="lg" className="flex flex-col gap-4">
                <Select
                  label={CASES_TEXT.enrolment}
                  placeholder={CASES_TEXT.enrolmentPlaceholder}
                  options={list.map((item) => ({
                    value: item.enrolmentId,
                    label: CASES_TEXT.selectedContext(item.studentName, item.programme, item.cohortYear),
                  }))}
                  value={selectedId}
                  onChange={(event) => setSelectedId(event.target.value)}
                  searchable
                  required
                />
                <p className="text-caption text-fg-muted">{CASES_TEXT.activateHint}</p>
              </Card>
              <div className="flex flex-wrap justify-end gap-3">
                <Link to={PATHS.graduateSchool.researchCases} className={buttonClasses({ variant: 'secondary' })}>
                  {CASES_TEXT.cancel}
                </Link>
                <Button type="submit" disabled={!selected} loading={isSubmitting}>
                  {CASES_TEXT.activateButton}
                </Button>
              </div>
            </form>
          )
        }
      </QueryView>
    </div>
  );
}
