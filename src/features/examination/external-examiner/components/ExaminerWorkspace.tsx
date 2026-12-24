import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { ApiError } from '@/shared/api';
import { humanise } from '@/shared/components/lifecycle';
import {
  Button,
  buttonClasses,
  Card,
  ConfirmDialog,
  DescriptionList,
  EmptyState,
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
import { dataChanges } from '@/shared/utils/emitter';
import { formatDate, formatDateTime } from '@/shared/utils/format';
import {
  declineContinuation,
  getMyAssignment,
  getThesisLink,
  listMyAssignments,
  listMyInvitations,
  recallDraft,
  rememberDraft,
  saveReportDraft,
  submitReplacementReport,
  submitReport,
  type MyAssignment,
  type MyReport,
} from '../api/examinerApi';
import { ASSIGNMENT_STATUS, EXAMINER_TEXT, OPEN_INVITATION } from '../content';
import { rememberedInvitations } from './invitationLink';

const TEXT = EXAMINER_TEXT;
const P = PATHS.examiner;

function Status({ value }: { value: string }) {
  const known = ASSIGNMENT_STATUS[value];
  return <StatusBadge tone={known?.tone ?? 'neutral'}>{known?.label ?? humanise(value)}</StatusBadge>;
}

const errorText = (error: unknown) =>
  error instanceof ApiError && error.status === 409 ? TEXT.common.conflict : error instanceof Error ? error.message : String(error);

// ---------------------------------------------------------------- dashboard

/** Pending invitations and accepted assignments, used for both the dashboard and the assignments page. */
export function ExaminerDashboard() {
  const data = useQuery(
    'examiner:overview',
    async () => {
      const [invitations, list] = await Promise.all([listMyInvitations(), listMyAssignments()]);
      const assignments = await Promise.all(list.map((item) => getMyAssignment(item.id)));
      return { invitations: invitations.filter((item) => OPEN_INVITATION.includes(item.status)), assignments };
    },
    dataChanges.subscribe,
  );
  const remembered = rememberedInvitations();

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.dashboard.title} description={TEXT.dashboard.description} />
      <QueryView query={data} loading={<SkeletonList rows={3} />} error={{ title: TEXT.common.loadError }}>
        {({ invitations, assignments }) => (
          <>
            {invitations.length > 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="type-section text-fg">{TEXT.dashboard.invitationsTitle}</h2>
                <p className="type-caption text-fg-muted">{TEXT.dashboard.invitationsHint}</p>
                {invitations.map((invitation) => (
                  <Card key={invitation.id} padding="md" className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <Status value={invitation.status} />
                      <p className="mt-1 text-caption text-fg-muted">{TEXT.dashboard.expires(formatDateTime(invitation.expiresAt))}</p>
                    </div>
                    {remembered.includes(invitation.id) && (
                      <Link to={`${PATHS.auth.examinerInvitation}?invitation=${encodeURIComponent(invitation.id)}`} className={buttonClasses({ variant: 'primary', size: 'sm' })}>
                        {TEXT.dashboard.continue}
                      </Link>
                    )}
                  </Card>
                ))}
              </section>
            )}
            <section className="flex flex-col gap-3">
              <h2 className="type-section text-fg">{TEXT.dashboard.assignmentsTitle}</h2>
              {assignments.length === 0 ? (
                <EmptyState icon="externalAssignments" title={TEXT.dashboard.empty} description={TEXT.dashboard.emptyText} />
              ) : (
                <ul className="flex flex-col gap-3">
                  {assignments.map((assignment) => (
                    <li key={assignment.id}>
                      <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(12rem,2fr)_auto_minmax(8rem,1fr)_7.5rem] md:items-center">
                        <div className="min-w-0">
                          <h3 className="text-body font-semibold text-fg">{assignment.title}</h3>
                          <p className="text-caption text-fg-muted">{assignment.filename}</p>
                        </div>
                        <Status value={assignment.status} />
                        <p className="text-caption text-fg-muted">{TEXT.common.reportDue(formatDate(assignment.reportDueAt))}</p>
                        <Link to={buildPath(P.assignment, { assignmentId: assignment.id })} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}>
                          {TEXT.common.open}
                        </Link>
                      </Card>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </QueryView>
    </div>
  );
}

// ---------------------------------------------------------------- assignment

function DeclineContinuation({ assignment, onDone }: { assignment: MyAssignment; onDone: () => void }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [pending, setPending] = useState(false);

  const submit = async () => {
    setPending(true);
    try {
      await declineContinuation(assignment.id, assignment.revision, reason);
      setOpen(false);
      toast.success(TEXT.assignment.declined);
      onDone();
    } catch (caught) {
      toast.error(TEXT.assignment.declineContinuation, errorText(caught));
    } finally {
      setPending(false);
    }
  };

  return (
    <Panel
      tone="info"
      title={TEXT.assignment.continuationTitle}
      actions={
        <Button variant="secondary" onClick={() => setOpen(true)}>
          {TEXT.assignment.declineContinuation}
        </Button>
      }
    >
      {TEXT.assignment.continuationText}
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void submit()}
        pending={pending}
        confirmDisabled={reason.trim() === ''}
        tone="warning"
        icon="warning"
        title={TEXT.assignment.declineContinuation}
        confirmLabel={TEXT.assignment.declineContinuation}
        cancelLabel={TEXT.common.cancel}
      >
        <Textarea label={TEXT.assignment.declineReason} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
      </ConfirmDialog>
    </Panel>
  );
}

const reportIdOf = (report: MyReport) => report.id ?? report.reportId ?? '';
const isFinal = (report: MyReport) => report.status === 'active' || report.status === 'submitted';

function ReportForm({ assignment, onChanged }: { assignment: MyAssignment; onChanged: () => void }) {
  const toast = useToast();
  const remembered = recallDraft(assignment.id);
  const [recommendation, setRecommendation] = useState(remembered?.recommendationKey ?? '');
  const [comments, setComments] = useState(assignment.reportDraft ?? '');
  const [revision, setRevision] = useState<number | null>(remembered?.revision ?? null);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const retry = useRef<{ fingerprint: string; key: string } | null>(null);

  const superseded = assignment.reports.find((report) => report.status === 'superseded');
  const replacing = Boolean(superseded) && !assignment.reports.some(isFinal);

  const save = async () => {
    const saved = await saveReportDraft(assignment.id, { expectedRevision: revision, recommendationKey: recommendation || null, comments });
    setRevision(saved.revision);
    rememberDraft(assignment.id, saved);
    return saved;
  };

  const onSave = async () => {
    setSaving(true);
    try {
      await save();
      toast.success(TEXT.assignment.draftSaved);
    } catch (caught) {
      toast.error(TEXT.assignment.saveDraft, caught instanceof ApiError && caught.status === 409 ? TEXT.assignment.conflictDraft : errorText(caught));
    } finally {
      setSaving(false);
    }
  };

  const requestSubmit = () => {
    const message = !recommendation ? TEXT.assignment.recommendationRequired : !comments.trim() ? TEXT.assignment.commentsRequired : null;
    setError(message);
    if (!message) setConfirming(true);
  };

  const onSubmit = async () => {
    setSubmitting(true);
    try {
      // The backend submits the saved draft, so the latest text is saved first.
      const saved = await save();
      const fingerprint = `${assignment.revision}:${saved.revision}`;
      if (retry.current?.fingerprint !== fingerprint) retry.current = { fingerprint, key: crypto.randomUUID() };
      if (replacing && superseded) await submitReplacementReport(reportIdOf(superseded), assignment.revision, saved.revision, retry.current.key);
      else await submitReport(assignment.id, assignment.revision, saved.revision, retry.current.key);
      retry.current = null;
      setConfirming(false);
      toast.success(TEXT.assignment.submitted);
      onChanged();
    } catch (caught) {
      setConfirming(false);
      toast.error(TEXT.assignment.submit, errorText(caught));
      if (caught instanceof ApiError && caught.status === 409) onChanged();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <h2 className="text-body font-semibold text-fg">{replacing ? TEXT.assignment.replacementTitle : TEXT.assignment.reportTitle}</h2>
      {replacing && <Panel tone="info" size="sm">{TEXT.assignment.replacementText}</Panel>}
      {!assignment.reportSubmissionConfigured && (
        <Panel tone="warning" icon size="sm">
          {TEXT.assignment.notConfigured}
        </Panel>
      )}
      <Select
        label={TEXT.assignment.recommendation}
        size="md"
        containerClassName="max-w-md"
        options={[{ value: '', label: TEXT.assignment.chooseRecommendation }, ...assignment.reportRecommendations.map((choice) => ({ value: choice.key, label: choice.label }))]}
        value={recommendation}
        onChange={(e) => setRecommendation(e.target.value)}
      />
      <Textarea label={TEXT.assignment.comments} hint={TEXT.assignment.commentsHint} rows={10} value={comments} onChange={(e) => setComments(e.target.value)} />
      {error && (
        <p role="alert" className="animate-shake type-caption text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="secondary" loading={saving} onClick={() => void onSave()}>
          {TEXT.assignment.saveDraft}
        </Button>
        <Button disabled={!assignment.reportSubmissionConfigured} onClick={requestSubmit}>
          {TEXT.assignment.submit}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void onSubmit()}
        pending={submitting}
        tone="warning"
        icon="warning"
        title={TEXT.assignment.submitTitle}
        description={TEXT.assignment.submitText}
        summary={assignment.reportRecommendations.find((choice) => choice.key === recommendation)?.label}
        confirmLabel={TEXT.assignment.submit}
        cancelLabel={TEXT.common.cancel}
      />
    </Card>
  );
}

function SubmittedReports({ reports }: { reports: MyReport[] }) {
  if (reports.length === 0) return null;
  return (
    <Card padding="lg" className="flex flex-col gap-3">
      <h2 className="text-body font-semibold text-fg">{TEXT.assignment.submittedTitle}</h2>
      {reports.map((report, index) => (
        <div key={reportIdOf(report) || index} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3 py-2">
          <div>
            <p className="type-label text-fg">{report.recommendationLabel ?? humanise(report.recommendationKey)}</p>
            {report.submittedAt && <p className="text-caption text-fg-muted">{TEXT.assignment.submittedOn(formatDateTime(report.submittedAt))}</p>}
          </div>
          {report.status && <Status value={report.status} />}
        </div>
      ))}
    </Card>
  );
}

export function ExaminerAssignment({ assignmentId }: { assignmentId: string }) {
  const toast = useToast();
  const assignment = useQuery(`examiner:assignment:${assignmentId}`, () => getMyAssignment(assignmentId), dataChanges.subscribe);
  const [opening, setOpening] = useState(false);

  const openThesis = async () => {
    // Open the tab first so the browser does not block it, then point it at the signed link.
    const tab = window.open('', '_blank');
    setOpening(true);
    try {
      const link = await getThesisLink(assignmentId);
      if (tab) tab.location.href = link.downloadUrl;
      else window.location.assign(link.downloadUrl);
    } catch (caught) {
      tab?.close();
      toast.error(TEXT.assignment.thesisFailed, errorText(caught));
    } finally {
      setOpening(false);
    }
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={assignment.data?.title ?? TEXT.assignment.title}
        breadcrumbs={[{ label: TEXT.dashboard.title, to: P.assignments }, { label: TEXT.assignment.title }]}
        actions={assignment.data ? <Status value={assignment.data.status} /> : undefined}
      />
      <QueryView query={assignment} loading={<SkeletonDetail />} error={{ title: TEXT.common.loadError }}>
        {(data) => {
          const finalReport = data.reports.some(isFinal);
          return (
            <>
              <Card padding="lg" className="flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-caption text-fg-muted">{TEXT.assignment.thesis}</p>
                    <h2 className="mt-1 text-body font-semibold text-fg">{data.filename}</h2>
                    <p className="mt-2 text-caption text-fg-muted">{TEXT.assignment.thesisNote}</p>
                  </div>
                  <Button variant="secondary" leftIcon="download" loading={opening} onClick={() => void openThesis()}>
                    {TEXT.assignment.openThesis}
                  </Button>
                </div>
                <DescriptionList
                  items={[
                    { label: TEXT.assignment.responseDue, value: formatDate(data.responseDueAt) },
                    { label: TEXT.assignment.reportDue, value: formatDate(data.reportDueAt) },
                  ]}
                />
              </Card>
              {data.availableActions.some((action) => action.includes('decline')) && <DeclineContinuation assignment={data} onDone={assignment.refetch} />}
              <SubmittedReports reports={data.reports} />
              {!finalReport && (data.status === 'accepted' || data.reports.some((report) => report.status === 'superseded')) && (
                <ReportForm assignment={data} onChanged={assignment.refetch} />
              )}
            </>
          );
        }}
      </QueryView>
    </div>
  );
}
