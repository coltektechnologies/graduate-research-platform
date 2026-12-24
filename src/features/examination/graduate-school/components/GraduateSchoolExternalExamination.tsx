import { useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { ApiError, ENDPOINTS } from '@/shared/api';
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
import { isEmail } from '@/shared/utils/email';
import {
  assignExaminer,
  cancelInvitation,
  dispatchAssignment,
  getAssignment,
  getDispatchItem,
  getInvitation,
  getReport,
  listCaseAssignments,
  listDispatchQueue,
  listInvitations,
  replaceExaminer,
  resendInvitation,
  searchExaminers,
  supersedeReport,
  type Assignment,
  type Deadlines,
  type DispatchItem,
  type ExaminerChoice,
  type ExaminerSearch,
} from '../api/externalApi';
import { CLOSED_INVITATION, EXTERNAL_STATUS, EXTERNAL_TEXT } from '../content/external';
import { useInstitutionId } from '../hooks/useStudents';

const TEXT = EXTERNAL_TEXT;
const P = PATHS.graduateSchool;
const subscribe = dataChanges.subscribe;

// ---------------------------------------------------------------- shared helpers

function Status({ value }: { value: string }) {
  const known = EXTERNAL_STATUS[value];
  return <StatusBadge tone={known?.tone ?? 'neutral'}>{known?.label ?? humanise(value)}</StatusBadge>;
}

const errorText = (error: unknown) =>
  error instanceof ApiError && error.status === 409 ? TEXT.common.conflict : error instanceof Error ? error.message : String(error);

/** One idempotency key per identical command, so a retried request is not recorded twice. */
function useRetryKey() {
  const ref = useRef<{ fingerprint: string; key: string } | null>(null);
  return {
    keyFor: (fingerprint: string) => {
      if (ref.current?.fingerprint !== fingerprint) ref.current = { fingerprint, key: crypto.randomUUID() };
      return ref.current.key;
    },
    done: () => {
      ref.current = null;
    },
  };
}

const isMissing = (error: unknown) => error instanceof ApiError && (error.status === 404 || error.status === 403);

function NotFound() {
  return <EmptyState icon="externalAssignments" title={TEXT.common.notFound} description={TEXT.common.notFoundText} />;
}

const dateInput = (offsetDays: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

/** End of the chosen day, local time. */
const endOfDay = (value: string) => new Date(`${value}T23:59:00`).toISOString();

function useDeadlines() {
  const [response, setResponse] = useState(dateInput(7));
  const [report, setReport] = useState(dateInput(42));
  const valid = response !== '' && report !== '' && new Date(endOfDay(response)) > new Date() && report > response;
  const value: Deadlines | null = valid ? { responseDueAt: endOfDay(response), reportDueAt: endOfDay(report) } : null;
  return { response, report, setResponse, setReport, valid, value };
}

function DeadlineFields({ deadlines }: { deadlines: ReturnType<typeof useDeadlines> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input label={TEXT.common.responseDue} type="date" size="md" min={dateInput(1)} value={deadlines.response} onChange={(e) => deadlines.setResponse(e.target.value)} />
      <Input
        label={TEXT.common.reportDue}
        type="date"
        size="md"
        min={deadlines.response || dateInput(1)}
        value={deadlines.report}
        error={deadlines.valid ? undefined : TEXT.common.deadlinesError}
        onChange={(e) => deadlines.setReport(e.target.value)}
      />
    </div>
  );
}

const choiceValid = (choice: ExaminerChoice) => choice.examinerName.trim() !== '' && isEmail(choice.email.trim());

/** Directory search plus name and email. The backend needs an email even for a directory academic. */
function ExaminerPicker({ institutionId, value, onChange }: { institutionId: string; value: ExaminerChoice; onChange: (next: ExaminerChoice) => void }) {
  const toast = useToast();
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<ExaminerSearch | null>(null);
  const [searching, setSearching] = useState(false);

  const search = async () => {
    const q = term.trim();
    if (!q) return;
    setSearching(true);
    try {
      setResults(await searchExaminers(institutionId, isEmail(q) ? { email: q } : { q }));
      if (isEmail(q) && !value.email) onChange({ ...value, email: q });
    } catch (error) {
      toast.error(TEXT.picker.search, errorText(error));
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <form
        className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <Input label={TEXT.picker.search} size="md" placeholder={TEXT.picker.searchPlaceholder} value={term} onChange={(e) => setTerm(e.target.value)} />
        <Button type="submit" variant="secondary" loading={searching}>
          {TEXT.picker.searchAction}
        </Button>
      </form>
      {results && (
        <div className="flex flex-col gap-2">
          {results.contactMatch && <StatusBadge tone="success">{TEXT.picker.contactMatch}</StatusBadge>}
          {results.items.length === 0 ? (
            <p className="type-caption text-fg-muted">{TEXT.picker.noResults}</p>
          ) : (
            results.items.map((item) => {
              const selected = value.academicId === item.academicId;
              return (
                <div key={item.academicId} className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2">
                  <div className="min-w-0">
                    <p className="type-label text-fg">{item.displayName}</p>
                    <p className="type-caption text-fg-muted">{humanise(item.affiliation)}</p>
                  </div>
                  {item.eligibleFor.examination ? (
                    <Button
                      size="sm"
                      variant={selected ? 'primary' : 'secondary'}
                      onClick={() => onChange(selected ? { ...value, academicId: undefined } : { ...value, academicId: item.academicId, examinerName: item.displayName })}
                    >
                      {selected ? TEXT.picker.selected : TEXT.picker.select}
                    </Button>
                  ) : (
                    <StatusBadge tone="neutral">{TEXT.picker.notEligible}</StatusBadge>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
      {!value.academicId && <p className="type-label text-fg">{TEXT.picker.newTitle}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={TEXT.picker.name}
          size="md"
          value={value.examinerName}
          readOnly={Boolean(value.academicId)}
          onChange={(e) => onChange({ ...value, examinerName: e.target.value })}
        />
        <Input
          label={TEXT.picker.email}
          type="email"
          size="md"
          value={value.email}
          error={value.email.trim() !== '' && !isEmail(value.email.trim()) ? TEXT.picker.emailRequired : undefined}
          onChange={(e) => onChange({ ...value, email: e.target.value })}
        />
      </div>
      {value.academicId && (
        <Button variant="ghost" size="sm" className="self-start" onClick={() => onChange({ email: value.email, examinerName: '' })}>
          {TEXT.picker.clear}
        </Button>
      )}
    </div>
  );
}

const EMPTY_CHOICE: ExaminerChoice = { email: '', examinerName: '' };

function ThesisButton({ versionId, filename }: { versionId: string; filename: string }) {
  const download = useFileDownload();
  return (
    <Button
      variant="secondary"
      size="sm"
      leftIcon="download"
      onClick={() => download({ name: filename, sizeBytes: 0, uploadedAt: '', downloadPath: ENDPOINTS.lifecycle.thesisVersions.download(versionId) })}
    >
      {TEXT.common.openThesis}
    </Button>
  );
}

// ---------------------------------------------------------------- dispatch queue

export function GraduateSchoolExternalDispatch() {
  const institutionId = useInstitutionId();
  const [term, setTerm] = useState('');
  const queue = useQuery(`external-dispatch:${institutionId}`, () => listDispatchQueue(institutionId), subscribe);
  const needle = term.trim().toLowerCase();

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.queue.title}
        description={TEXT.queue.description}
        actions={
          <Link to={P.externalInvitations} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            {TEXT.queue.invitations}
          </Link>
        }
      />
      <Input aria-label={TEXT.queue.search} placeholder={TEXT.queue.search} leftIcon="search" size="md" value={term} onChange={(e) => setTerm(e.target.value)} containerClassName="max-w-md" />
      <QueryView
        query={queue}
        loading={<SkeletonList rows={4} />}
        error={{ title: TEXT.common.loadError }}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="externalAssignments" title={TEXT.queue.empty} description={TEXT.queue.emptyText} />}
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
                      <p className="text-caption text-fg-muted">{TEXT.queue.received(formatDate(item.receivedAt))}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-body text-fg">{item.title}</p>
                      <p className="text-caption text-fg-muted">
                        {TEXT.common.version(item.versionNumber)}
                        {item.dueAt ? ` · ${TEXT.queue.due(formatDate(item.dueAt))}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Status value={item.status} />
                      {item.attention !== 'normal' && <Status value={item.attention} />}
                    </div>
                    <Link to={buildPath(P.externalDispatchDetail, { caseId: item.caseId })} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}>
                      {TEXT.common.open}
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

// ---------------------------------------------------------------- case page

function AssignForm({ institutionId, item, onDone }: { institutionId: string; item: DispatchItem; onDone: () => void }) {
  const toast = useToast();
  const retry = useRetryKey();
  const deadlines = useDeadlines();
  const [choice, setChoice] = useState<ExaminerChoice>(EMPTY_CHOICE);
  const [pending, setPending] = useState(false);
  const ready = choiceValid(choice) && deadlines.value !== null;

  const submit = async () => {
    if (!deadlines.value || !choiceValid(choice)) return;
    setPending(true);
    try {
      await assignExaminer(institutionId, item, choice, deadlines.value, retry.keyFor(JSON.stringify([item.revision, choice, deadlines.value])));
      retry.done();
      toast.success(TEXT.detail.assigned);
      onDone();
    } catch (error) {
      toast.error(TEXT.detail.assign, errorText(error));
      if (error instanceof ApiError && error.status === 409) onDone();
    } finally {
      setPending(false);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-5">
      <div>
        <h2 className="text-body font-semibold text-fg">{TEXT.detail.assignTitle}</h2>
        <p className="mt-2 text-caption text-fg-muted">{TEXT.detail.assignText}</p>
      </div>
      <ExaminerPicker institutionId={institutionId} value={choice} onChange={setChoice} />
      <DeadlineFields deadlines={deadlines} />
      <div className="flex justify-end">
        <Button disabled={!ready} loading={pending} onClick={() => void submit()}>
          {TEXT.detail.assign}
        </Button>
      </div>
    </Card>
  );
}

function InvitationHistory({ assignment }: { assignment: Assignment }) {
  if (assignment.invitations.length === 0) return <p className="text-caption text-fg-muted">{TEXT.detail.noHistory}</p>;
  return (
    <ul className="flex flex-col gap-2">
      {assignment.invitations.map((invitation) => (
        <li key={invitation.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3 py-2">
          <div className="flex flex-col gap-0.5">
            <Status value={invitation.status} />
            <p className="text-caption text-fg-muted">
              {invitation.responseAt ? TEXT.detail.responded(formatDateTime(invitation.responseAt)) : TEXT.detail.expires(formatDateTime(invitation.expiresAt))}
              {invitation.reason ? ` · ${invitation.reason}` : ''}
            </p>
          </div>
          <Link to={buildPath(P.externalInvitationRecovery, { invitationId: invitation.id })} className={buttonClasses({ variant: 'ghost', size: 'sm' })}>
            {TEXT.detail.recover}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function AssignmentCard({ institutionId, assignment, onChanged }: { institutionId: string; assignment: Assignment; onChanged: () => void }) {
  const toast = useToast();
  const retry = useRetryKey();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const canDispatch = assignment.invitations.length === 0 && (assignment.status === 'pending' || assignment.status === 'assigned');
  const reports = assignment.reports ?? [];

  const dispatch = async () => {
    setPending(true);
    try {
      await dispatchAssignment(institutionId, assignment, retry.keyFor(`${assignment.id}:${assignment.revision}`));
      retry.done();
      toast.success(TEXT.detail.dispatched);
      setConfirming(false);
      onChanged();
    } catch (error) {
      setConfirming(false);
      toast.error(TEXT.detail.dispatch, errorText(error));
      onChanged();
    } finally {
      setPending(false);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-caption text-fg-muted">{TEXT.detail.examiner}</p>
          <h2 className="mt-1 text-section font-semibold text-fg">{assignment.examinerName}</h2>
          <p className="text-caption text-fg-muted">{assignment.invitedEmail}</p>
        </div>
        <Status value={assignment.status} />
      </div>
      <DescriptionList
        items={[
          { label: TEXT.common.responseDue, value: formatDate(assignment.responseDueAt) },
          { label: TEXT.common.reportDue, value: formatDate(assignment.reportDueAt) },
        ]}
      />
      {canDispatch && (
        <Panel tone="info" title={TEXT.detail.dispatchTitle} actions={<Button onClick={() => setConfirming(true)}>{TEXT.detail.dispatch}</Button>}>
          {TEXT.detail.dispatchText}
        </Panel>
      )}
      <div className="flex flex-col gap-2">
        <h3 className="type-label text-fg">{TEXT.detail.history}</h3>
        <InvitationHistory assignment={assignment} />
      </div>
      {reports.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="type-label text-fg">{TEXT.detail.reports}</h3>
          {reports.map((report) => (
            <div key={report.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3 py-2">
              <div>
                <p className="type-label text-fg">{report.recommendationLabel}</p>
                <p className="text-caption text-fg-muted">{TEXT.report.submitted(formatDateTime(report.submittedAt))}</p>
              </div>
              <Status value={report.status} />
            </div>
          ))}
          <Link to={buildPath(P.externalReport, { caseId: assignment.caseId })} className={buttonClasses({ variant: 'primary', size: 'sm', className: 'self-start' })}>
            {TEXT.detail.openReport}
          </Link>
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void dispatch()}
        pending={pending}
        tone="warning"
        icon="warning"
        title={TEXT.detail.dispatchConfirm}
        description={TEXT.detail.dispatchText}
        summary={TEXT.detail.dispatchSummary(assignment.examinerName, assignment.invitedEmail)}
        confirmLabel={TEXT.detail.dispatch}
        cancelLabel={TEXT.common.cancel}
      />
    </Card>
  );
}

const isOpen = (assignment: Assignment) => !['declined', 'expired', 'cancelled', 'replaced'].includes(assignment.status);

export function GraduateSchoolExternalDispatchDetail({ caseId }: { caseId: string }) {
  const institutionId = useInstitutionId();
  const item = useQuery(`external-dispatch:${institutionId}:${caseId}`, () => getDispatchItem(institutionId, caseId), subscribe);
  const assignments = useQuery(`external-assignments:${institutionId}:${caseId}`, () => listCaseAssignments(institutionId, caseId), subscribe);
  const refresh = () => {
    item.refetch();
    assignments.refetch();
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.detail.title}
        description={item.data ? `${item.data.studentName} · ${item.data.title}` : undefined}
        breadcrumbs={[{ label: TEXT.queue.title, to: P.externalDispatch }, { label: item.data?.studentName ?? TEXT.common.case }]}
        actions={item.data ? <Status value={item.data.status} /> : undefined}
      />
      <QueryView query={assignments} loading={<SkeletonDetail />} error={{ title: TEXT.common.loadError }}>
        {(list) => {
          const current = list.find(isOpen) ?? null;
          const earlier = list.filter((entry) => entry !== current);
          const queued = item.data ?? null;
          return (
            <>
              {queued ? (
                <Card padding="lg" className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-caption text-fg-muted">{TEXT.detail.package}</p>
                    <h2 className="mt-1 text-section font-semibold text-fg">{TEXT.common.version(queued.versionNumber)}</h2>
                    <p className="text-caption text-fg-muted">{queued.filename}</p>
                    <p className="mt-3 text-body text-fg-muted">{TEXT.detail.packageNote}</p>
                  </div>
                  <ThesisButton versionId={queued.versionId} filename={queued.filename} />
                </Card>
              ) : (
                item.status === 'success' && (
                  <Panel tone="info" icon title={TEXT.detail.notInQueue}>
                    {TEXT.detail.notInQueueText}
                  </Panel>
                )
              )}
              {current ? (
                <AssignmentCard institutionId={institutionId} assignment={current} onChanged={refresh} />
              ) : queued?.status === 'validated' ? (
                <AssignForm institutionId={institutionId} item={queued} onDone={refresh} />
              ) : (
                queued && (
                  <Card padding="lg">
                    <p className="text-body text-fg-muted">{TEXT.detail.noAssignment}</p>
                  </Card>
                )
              )}
              {earlier.length > 0 && (
                <section className="flex flex-col gap-3">
                  <h2 className="type-section text-fg">{TEXT.detail.earlier}</h2>
                  {earlier.map((entry) => (
                    <AssignmentCard key={entry.id} institutionId={institutionId} assignment={entry} onChanged={refresh} />
                  ))}
                </section>
              )}
            </>
          );
        }}
      </QueryView>
    </div>
  );
}

/** Assigning now happens on the case's dispatch page; this older address forwards there. */
export function GraduateSchoolAssignExternalExaminer({ caseId }: { caseId: string }) {
  return <Navigate to={caseId ? buildPath(P.externalDispatchDetail, { caseId }) : P.externalDispatch} replace />;
}

// ---------------------------------------------------------------- examiner directory

export function GraduateSchoolExternalIdentity() {
  const institutionId = useInstitutionId();
  const [choice, setChoice] = useState<ExaminerChoice>(EMPTY_CHOICE);

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.identity.title} description={TEXT.identity.description} />
      <Card padding="lg">
        <ExaminerPicker institutionId={institutionId} value={choice} onChange={setChoice} />
      </Card>
      <Panel tone="neutral" size="sm">
        {TEXT.identity.hint}
      </Panel>
    </div>
  );
}

// ---------------------------------------------------------------- invitations

const INVITATION_FILTERS = ['', 'pending', 'delivered', 'accepted', 'declined', 'expired', 'cancelled'];

export function GraduateSchoolExternalInvitations() {
  const institutionId = useInstitutionId();
  const [status, setStatus] = useState('');
  const invitations = useQuery(`external-invitations:${institutionId}:${status}`, () => listInvitations(institutionId, status || undefined), subscribe);

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.invitations.title}
        description={TEXT.invitations.description}
        breadcrumbs={[{ label: TEXT.queue.title, to: P.externalDispatch }, { label: TEXT.invitations.title }]}
      />
      <Select
        label={TEXT.invitations.status}
        size="md"
        containerClassName="max-w-xs"
        options={INVITATION_FILTERS.map((value) => ({ value, label: value ? (EXTERNAL_STATUS[value]?.label ?? humanise(value)) : TEXT.invitations.all }))}
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      />
      <QueryView
        query={invitations}
        loading={<SkeletonList rows={4} />}
        error={{ title: TEXT.common.loadError }}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="externalAssignments" title={TEXT.invitations.empty} description={TEXT.invitations.emptyText} filtered={status !== ''} onClearFilters={() => setStatus('')} />}
      >
        {(list) => (
          <ul className="flex flex-col gap-3">
            {list.map((invitation) => (
              <li key={invitation.id}>
                <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(12rem,1.5fr)_auto_minmax(10rem,1fr)_7.5rem] md:items-center">
                  <div className="min-w-0">
                    <h2 className="text-body font-semibold text-fg">{invitation.examinerName}</h2>
                    <Link to={buildPath(P.externalDispatchDetail, { caseId: invitation.caseId })} className="text-caption text-primary hover:underline">
                      {TEXT.common.case}
                    </Link>
                  </div>
                  <Status value={invitation.status} />
                  <p className="text-caption text-fg-muted">
                    {TEXT.invitations.sent(formatDate(invitation.createdAt))} · {TEXT.invitations.expires(formatDate(invitation.expiresAt))}
                  </p>
                  <Link to={buildPath(P.externalInvitationRecovery, { invitationId: invitation.id })} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}>
                    {TEXT.common.open}
                  </Link>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </QueryView>
    </div>
  );
}

// ---------------------------------------------------------------- invitation recovery

type RecoveryAction = 'resend' | 'replace' | 'cancel';

function RecoveryForm({ institutionId, invitationId, assignment, actions, onDone }: { institutionId: string; invitationId: string; assignment: Assignment; actions: RecoveryAction[]; onDone: () => void }) {
  const toast = useToast();
  const retry = useRetryKey();
  const deadlines = useDeadlines();
  const [action, setAction] = useState<RecoveryAction>(actions[0] ?? 'resend');
  const [reason, setReason] = useState('');
  const [choice, setChoice] = useState<ExaminerChoice>(EMPTY_CHOICE);
  const [pending, setPending] = useState(false);

  const ready = reason.trim() !== '' && (action === 'cancel' || deadlines.value !== null) && (action !== 'replace' || choiceValid(choice));
  const descriptions: Record<RecoveryAction, [string, string]> = {
    resend: [TEXT.recovery.resend, TEXT.recovery.resendText],
    replace: [TEXT.recovery.replace, TEXT.recovery.replaceText],
    cancel: [TEXT.recovery.cancel, TEXT.recovery.cancelText],
  };

  const submit = async () => {
    if (!ready) return;
    setPending(true);
    const key = retry.keyFor(JSON.stringify([action, assignment.revision, reason, choice, deadlines.value]));
    try {
      if (action === 'cancel') {
        await cancelInvitation(institutionId, invitationId, assignment, reason, key);
        toast.success(TEXT.recovery.cancelled);
      } else if (action === 'resend' && deadlines.value) {
        await resendInvitation(institutionId, invitationId, assignment, reason, deadlines.value, key);
        toast.success(TEXT.recovery.resent);
      } else if (deadlines.value) {
        await replaceExaminer(institutionId, invitationId, assignment, reason, choice, deadlines.value, key);
        toast.success(TEXT.recovery.replaced);
      }
      retry.done();
      onDone();
    } catch (error) {
      toast.error(descriptions[action][0], errorText(error));
      if (error instanceof ApiError && error.status === 409) onDone();
    } finally {
      setPending(false);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-5">
      <h2 className="text-body font-semibold text-fg">{TEXT.recovery.options}</h2>
      <div className="grid gap-3 md:grid-cols-3">
        {actions.map((option) => (
          <ChoiceCard key={option} title={descriptions[option][0]} description={descriptions[option][1]} selected={action === option} onSelect={() => setAction(option)} />
        ))}
      </div>
      {action === 'replace' && <ExaminerPicker institutionId={institutionId} value={choice} onChange={setChoice} />}
      {action !== 'cancel' && <DeadlineFields deadlines={deadlines} />}
      <Textarea label={TEXT.common.reason} hint={TEXT.common.reasonHint} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
      <div className="flex justify-end">
        <Button variant={action === 'cancel' ? 'danger' : 'primary'} disabled={!ready} loading={pending} onClick={() => void submit()}>
          {TEXT.recovery.confirm}
        </Button>
      </div>
    </Card>
  );
}

export function GraduateSchoolExternalInvitationRecovery({ invitationId }: { invitationId: string }) {
  const institutionId = useInstitutionId();
  const detail = useQuery(
    `external-invitation:${institutionId}:${invitationId}`,
    async () => {
      const invitation = await getInvitation(institutionId, invitationId);
      const assignment = await getAssignment(institutionId, invitation.assignment.id);
      return { invitation, assignment };
    },
    subscribe,
  );

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.recovery.title}
        description={detail.data ? detail.data.invitation.assignment.examinerName : undefined}
        breadcrumbs={[{ label: TEXT.invitations.title, to: P.externalInvitations }, { label: TEXT.recovery.title }]}
        actions={detail.data ? <Status value={detail.data.invitation.status} /> : undefined}
      />
      {isMissing(detail.error) ? (
        <NotFound />
      ) : (
        <QueryView query={detail} loading={<SkeletonDetail />} error={{ title: TEXT.common.loadError }}>
          {({ invitation, assignment }) => {
            const latest = assignment.invitations.at(-1)?.id === invitation.id || assignment.invitations.length === 0;
            const closed = CLOSED_INVITATION.includes(invitation.status);
            const actions: RecoveryAction[] = !latest ? [] : closed ? ['replace'] : invitation.status === 'accepted' ? [] : ['resend', 'cancel'];
            return (
              <>
                <Card padding="lg" className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-body font-semibold text-fg">{TEXT.recovery.preserved}</h2>
                      <p className="mt-1 text-caption text-fg-muted">
                        {assignment.examinerName} · {assignment.invitedEmail}
                      </p>
                    </div>
                    <Link to={buildPath(P.externalDispatchDetail, { caseId: assignment.caseId })} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                      {TEXT.recovery.openCase}
                    </Link>
                  </div>
                  <DescriptionList
                    items={[
                      { label: TEXT.invitations.status, value: <Status value={invitation.status} /> },
                      { label: TEXT.detail.history, value: invitation.responseAt ? TEXT.detail.responded(formatDateTime(invitation.responseAt)) : TEXT.detail.expires(formatDateTime(invitation.expiresAt)) },
                      ...(invitation.reason ? [{ label: TEXT.common.reason, value: invitation.reason }] : []),
                    ]}
                  />
                </Card>
                {actions.length > 0 ? (
                  <RecoveryForm institutionId={institutionId} invitationId={invitation.id} assignment={assignment} actions={actions} onDone={detail.refetch} />
                ) : (
                  <Panel tone="neutral" size="sm">
                    {TEXT.recovery.none}
                  </Panel>
                )}
              </>
            );
          }}
        </QueryView>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- report

function SupersedeButton({ institutionId, reportId, assignment, onDone }: { institutionId: string; reportId: string; assignment: Assignment; onDone: () => void }) {
  const toast = useToast();
  const retry = useRetryKey();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [pending, setPending] = useState(false);

  const submit = async () => {
    if (!reason.trim()) return;
    setPending(true);
    try {
      await supersedeReport(institutionId, reportId, assignment, reason, retry.keyFor(`${reportId}:${assignment.revision}:${reason}`));
      retry.done();
      toast.success(TEXT.report.superseded);
      setOpen(false);
      onDone();
    } catch (error) {
      toast.error(TEXT.report.supersede, errorText(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        {TEXT.report.supersede}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void submit()}
        pending={pending}
        confirmDisabled={reason.trim() === ''}
        tone="warning"
        icon="warning"
        title={TEXT.report.supersedeTitle}
        description={TEXT.report.supersedeText}
        confirmLabel={TEXT.report.supersede}
        cancelLabel={TEXT.common.cancel}
      >
        <Textarea label={TEXT.common.reason} hint={TEXT.common.reasonHint} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
      </ConfirmDialog>
    </>
  );
}

export function GraduateSchoolExternalReportProcessing({ caseId }: { caseId: string }) {
  const institutionId = useInstitutionId();
  const data = useQuery(
    `external-reports:${institutionId}:${caseId}`,
    async () => {
      const assignments = await listCaseAssignments(institutionId, caseId);
      const entries = assignments.flatMap((assignment) => (assignment.reports ?? []).map((summary) => ({ assignment, summary })));
      const reports = await Promise.all(entries.map(async (entry) => ({ ...entry, report: await getReport(institutionId, entry.summary.id) })));
      return reports;
    },
    subscribe,
  );

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.report.title}
        breadcrumbs={[
          { label: TEXT.queue.title, to: P.externalDispatch },
          { label: TEXT.detail.title, to: buildPath(P.externalDispatchDetail, { caseId }) },
          { label: TEXT.report.title },
        ]}
      />
      <QueryView
        query={data}
        loading={<SkeletonDetail />}
        error={{ title: TEXT.common.loadError }}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="externalAssignments" title={TEXT.report.empty} />}
      >
        {(list) => (
          <>
            {list.map(({ assignment, report }) => (
              <Card key={report.id} padding="lg" className="flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-caption text-fg-muted">{TEXT.report.recommendation}</p>
                    <h2 className="mt-1 text-section font-semibold text-fg">{report.recommendationLabel}</h2>
                    <p className="text-caption text-fg-muted">
                      {assignment.examinerName} · {TEXT.report.submitted(formatDateTime(report.submittedAt))}
                      {report.replacesId ? ` · ${TEXT.report.replaces}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Status value={report.status} />
                    {report.status === 'active' && <SupersedeButton institutionId={institutionId} reportId={report.id} assignment={assignment} onDone={data.refetch} />}
                  </div>
                </div>
                <div>
                  <h3 className="type-label text-fg">{TEXT.report.comments}</h3>
                  <p className="mt-2 whitespace-pre-line text-body text-fg">{report.comments}</p>
                </div>
                {report.supersessionReason && (
                  <Panel tone="neutral" size="sm" title={TEXT.report.supersededReason}>
                    {report.supersessionReason}
                  </Panel>
                )}
              </Card>
            ))}
            <Panel tone="info" title={TEXT.report.routeTitle}>
              {TEXT.report.routeText}
            </Panel>
          </>
        )}
      </QueryView>
    </div>
  );
}
