import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { Button, Card, ConfirmDialog, PageHeader, StatusBadge, buttonClasses, type BadgeTone } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { confirmExternalDispatch, confirmExternalReportRoute } from '@/mocks/graduateSchoolWorkflows';
import { useGraduateSchoolWorkflow } from '../hooks/useGraduateSchoolWorkflow';
import { WORKFLOW_TEXT as TEXT } from '../content/workflows';
import type { DispatchStatus, ExternalDispatch, ReportRoute } from '../types/workflows';

const dispatchLabels: Record<DispatchStatus, string> = {
  Ready: TEXT.dispatch.ready,
  Blocked: TEXT.dispatch.blocked,
  Waiting: TEXT.dispatch.waiting,
  Dispatched: TEXT.dispatch.dispatched,
};

const dispatchTones: Record<DispatchStatus, BadgeTone> = {
  Ready: 'success',
  Blocked: 'danger',
  Waiting: 'warning',
  Dispatched: 'info',
};

const dispatchNotFound = () => (
  <Card padding="lg" className="flex flex-col items-start gap-4">
    <p className="text-body text-fg-muted">{TEXT.dispatch.description}</p>
    <Link to={PATHS.graduateSchool.externalDispatch} className={buttonClasses({ variant: 'secondary' })}>
      {TEXT.dispatch.title}
    </Link>
  </Card>
);

export function GraduateSchoolExternalDispatch() {
  const { dispatches } = useGraduateSchoolWorkflow();

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.dispatch.title} description={TEXT.dispatch.description} />
      <div className="flex justify-end">
        <Link
          to={PATHS.graduateSchool.externalInvitations}
          className={buttonClasses({ variant: 'secondary', size: 'sm' })}
        >
          View invitation tracking
        </Link>
      </div>
      <ul className="flex flex-col gap-4">
        {dispatches.map((item) => (
          <li key={item.caseId}>
            <DispatchQueueRow item={item} />
          </li>
        ))}
      </ul>
      <Card padding="lg" className="border-info/20 bg-info-soft">
        <p className="text-caption text-fg">{TEXT.dispatch.note}</p>
      </Card>
    </div>
  );
}

function DispatchQueueRow({ item }: { item: ExternalDispatch }) {
  return (
    <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(8rem,1fr)_minmax(9rem,1.3fr)_minmax(7rem,1fr)_7.5rem] md:items-center">
      <div>
        <p className="text-micro text-fg-muted">{item.caseId}</p>
        <h2 className="mt-2 text-body font-semibold text-fg">{item.student}</h2>
      </div>
      <div>
        <p className="text-body text-fg">{item.packageVersion}</p>
        <p className="mt-1 text-caption text-fg-muted">{item.note}</p>
      </div>
      <StatusBadge tone={dispatchTones[item.status]}>{dispatchLabels[item.status]}</StatusBadge>
      <Link
          to={buildPath(PATHS.graduateSchool.externalDispatchDetail, { caseId: item.caseId })}
        className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
      >
        {TEXT.dispatch.open}
      </Link>
    </Card>
  );
}

export function GraduateSchoolExternalDispatchDetail({ caseId }: { caseId: string }) {
  const { dispatches } = useGraduateSchoolWorkflow();
  const record = dispatches.find((item) => item.caseId === caseId);
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  if (!record) return dispatchNotFound();

  const handleDispatch = () => {
    const result = confirmExternalDispatch(caseId);
    if (!result.ok) {
      toast.warning(TEXT.dispatch.title, result.message);
      return;
    }
    toast.success(TEXT.dispatch.dispatched);
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.dispatch.detailTitle}
        description={`${record.student} · ${record.packageVersion}`}
        breadcrumbs={[
          { label: TEXT.cases.title, to: PATHS.graduateSchool.researchCases },
          { label: record.caseId, to: buildPath(PATHS.graduateSchool.researchCase, { caseId: record.caseId }) },
          { label: TEXT.dispatch.title },
        ]}
        actions={<StatusBadge tone={dispatchTones[record.status]}>{dispatchLabels[record.status]}</StatusBadge>}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card padding="lg">
          <h2 className="text-body font-semibold text-fg">{TEXT.dispatch.package}</h2>
          <h3 className="mt-5 text-section font-semibold text-fg">{record.packageVersion}</h3>
          <p className="mt-2 text-caption text-fg-muted">PDF · 7.2 MB · validated 16 Oct 2026</p>
          <p className="mt-5 text-body text-fg-muted">
            This exact immutable version will be visible to the external examiner.
          </p>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => toast.info(TEXT.dispatch.package, 'No document preview is attached to this local mock record.')}
          >
            Open package
          </Button>
        </Card>
        <Card padding="lg">
          <h2 className="text-body font-semibold text-fg">{TEXT.dispatch.examiner}</h2>
          {record.examiner ? (
            <>
              <h3 className="mt-5 text-section font-semibold text-fg">{record.examiner}</h3>
              <p className="mt-2 text-caption text-fg-muted">
                {record.examinerInstitution} · {record.examinerSpeciality}
              </p>
              <StatusBadge tone={record.examinerAvailable ? 'success' : 'danger'} className="mt-4">
                {record.examinerAvailable ? TEXT.dispatch.available : TEXT.dispatch.notAvailable}
              </StatusBadge>
              <p className="mt-2 text-micro text-fg-muted">
                Active assignments: {record.activeAssignments} · historical median turnaround: {record.medianTurnaround}
              </p>
            </>
          ) : (
            <p className="mt-4 text-body text-fg-muted">{record.note}</p>
          )}
        </Card>
      </div>
      <Card padding="lg">
        <h2 className="mb-5 text-body font-semibold text-fg">{TEXT.dispatch.timings}</h2>
        <dl className="grid gap-5 sm:grid-cols-2">
          <DetailItem label={TEXT.dispatch.responseDue} value={record.responseDue} />
          <DetailItem label={TEXT.dispatch.reportDue} value={record.reportDue} />
          <DetailItem label="Reminder cadence" value={TEXT.dispatch.cadenceValue} />
          <DetailItem label={TEXT.dispatch.contact} value={TEXT.dispatch.contactValue} />
        </dl>
      </Card>
      <Card padding="lg" className="flex flex-col gap-4 border-info/20 bg-info-soft sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-3xl text-body text-fg">{TEXT.dispatch.note}</p>
        {record.status === 'Dispatched' ? (
          <Link
            to={buildPath(PATHS.graduateSchool.externalReport, { caseId: record.caseId })}
            className={buttonClasses({ variant: 'primary', size: 'sm', className: 'shrink-0' })}
          >
            {TEXT.cases.processReport}
          </Link>
        ) : record.status === 'Ready' ? (
          <Button onClick={() => setConfirmOpen(true)} className="shrink-0">Dispatch</Button>
        ) : (
          <Button onClick={handleDispatch} disabled className="shrink-0">
            {TEXT.dispatch.confirm}
          </Button>
        )}
      </Card>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          handleDispatch();
          setConfirmOpen(false);
        }}
        title="Dispatch examination copy?"
        description={`This creates the scoped external assignment and invitation for ${record.examiner ?? 'the selected examiner'} using the exact immutable ${record.packageVersion}.`}
        tone="warning"
        icon="warning"
        summary={`Response due: ${record.responseDue} · Report due: ${record.reportDue} · Case ${record.caseId}`}
        confirmLabel="Dispatch"
      />
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:items-baseline">
      <dt className="text-caption text-fg-muted">{label}</dt>
      <dd className="text-body font-medium text-fg">{value}</dd>
    </div>
  );
}

export function GraduateSchoolExternalReportProcessing({ caseId }: { caseId: string }) {
  const { reports } = useGraduateSchoolWorkflow();
  const record = reports.find((item) => item.caseId === caseId);
  const toast = useToast();
  const [selectedRoute, setSelectedRoute] = useState<ReportRoute>(record?.selectedRoute ?? 'Internal verification');
  const [confirmOpen, setConfirmOpen] = useState(false);
  if (!record) return dispatchNotFound();

  const commitRoute = () => {
    const result = confirmExternalReportRoute(caseId, selectedRoute);
    if (!result.ok) {
      toast.warning(TEXT.report.title, result.message);
      return;
    }
    toast.success(TEXT.report.processed);
    setConfirmOpen(false);
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.report.title}
        description={`${record.student} · ${record.packageVersion}`}
        breadcrumbs={[
          { label: TEXT.cases.title, to: PATHS.graduateSchool.researchCases },
          { label: record.caseId, to: buildPath(PATHS.graduateSchool.researchCase, { caseId: record.caseId }) },
          { label: TEXT.report.title },
        ]}
        actions={<StatusBadge tone="success">{TEXT.report.received}</StatusBadge>}
      />
      <Card padding="lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="text-body font-semibold text-fg">External Report v1</h2>
            <h3 className="text-section font-semibold text-fg">{record.decision}</h3>
            <p className="text-body text-fg-muted">
              {record.examiner} · submitted {record.submitted} · reviewed {record.packageVersion}
            </p>
            <p className="text-micro text-fg-muted">{record.visibility}</p>
          </div>
          <Button
            variant="secondary"
            onClick={() => toast.info(TEXT.report.openReport, 'The full external report is restricted in this local mock.')}
          >
            {TEXT.report.openReport}
          </Button>
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card padding="lg">
          <h2 className="mb-5 text-body font-semibold text-fg">{TEXT.report.requirements}</h2>
          <ol className="flex list-decimal flex-col gap-4 pl-5">
            {record.requirements.map((requirement) => (
              <li key={requirement} className="text-body text-fg">{requirement}</li>
            ))}
          </ol>
        </Card>
        <Card padding="lg" className="border-info/20 bg-info-soft">
          <h2 className="text-body font-semibold text-info">{TEXT.report.chooseRoute}</h2>
          <p className="mt-3 text-body text-fg">{TEXT.report.routeDescription}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {([TEXT.report.internal, TEXT.report.external] as const).map((route) => (
              <Button
                key={route}
                variant={selectedRoute === route ? 'primary' : 'secondary'}
                onClick={() => setSelectedRoute(route)}
              >
                {route}
              </Button>
            ))}
          </div>
        </Card>
      </div>
      <Card padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-body font-semibold text-fg">{TEXT.report.selected(selectedRoute)}</h2>
          <p className="mt-2 text-caption text-fg-muted">
            {selectedRoute === TEXT.report.internal ? TEXT.report.internalDescription : TEXT.report.externalDescription}
          </p>
        </div>
        <Button onClick={() => setConfirmOpen(true)} disabled={record.processed} className="shrink-0">
          {record.processed ? TEXT.report.processed : TEXT.report.confirm}
        </Button>
      </Card>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={commitRoute}
        title="Confirm correction route?"
        description="The external report allows internal verification or external re-review according to policy. The selected route becomes the active correction path."
        tone="warning"
        icon="warning"
        summary={`Selected: ${selectedRoute} · Case ${record.caseId}`}
        summaryTone="info"
        confirmLabel="Confirm route"
      />
    </div>
  );
}
