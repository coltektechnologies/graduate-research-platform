import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { Button, Card, ConfirmDialog, PageHeader, StatusBadge, buttonClasses } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { clearPostDefenseCorrections, grantAcademicFinalApproval } from '@/mocks/graduateSchoolWorkflows';
import { useGraduateSchoolWorkflow } from '../hooks/useGraduateSchoolWorkflow';
import { WORKFLOW_TEXT as TEXT } from '../content/workflows';

const notFound = () => (
  <Card padding="lg" className="flex flex-col items-start gap-4">
    <p className="text-body text-fg-muted">{TEXT.correction.description}</p>
    <Link to={PATHS.graduateSchool.researchCases} className={buttonClasses({ variant: 'secondary' })}>
      {TEXT.cases.title}
    </Link>
  </Card>
);

export function GraduateSchoolCorrectionCycleOperations({
  caseId,
  cycleId,
}: {
  caseId: string;
  cycleId: string;
}) {
  const { correctionCycles } = useGraduateSchoolWorkflow();
  const cycle = correctionCycles.find((item) => item.caseId === caseId && String(item.cycle) === cycleId);
  const toast = useToast();
  if (!cycle) return notFound();

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.correction.title}
        description="Track requirements, route, owner, corrected submission and deadlines."
        breadcrumbs={[
          { label: TEXT.cases.title, to: PATHS.graduateSchool.researchCases },
          { label: cycle.student, to: buildPath(PATHS.graduateSchool.researchCase, { caseId }) },
          { label: `Correction cycle ${cycle.cycle}` },
        ]}
        actions={<StatusBadge tone="danger">{TEXT.dispatch.waiting === 'Waiting' ? 'Overdue' : TEXT.dispatch.waiting}</StatusBadge>}
      />
      <Card padding="lg" className="border-warning/30 bg-warning-soft">
        <h2 className="text-body font-semibold text-warning">
          Cycle {cycle.cycle} · {cycle.route}
        </h2>
        <p className="mt-3 text-body text-fg">{cycle.source}</p>
        <p className="mt-3 text-caption text-danger">
          Current action owner: {cycle.owner} · due {cycle.deadline}
        </p>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card padding="lg" className="flex min-h-64 flex-col gap-5">
          <h2 className="text-body font-semibold text-fg">{TEXT.correction.requirements}</h2>
          <ul className="flex flex-col gap-4">
            {cycle.requirements.map((requirement) => (
              <li key={requirement.label} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <span className="text-body text-fg">{requirement.label}</span>
                <StatusBadge tone={requirement.status === 'Addressed' ? 'success' : 'warning'}>
                  {requirement.status}
                </StatusBadge>
              </li>
            ))}
          </ul>
        </Card>
        <Card padding="lg" className="flex flex-col gap-5">
          <h2 className="text-body font-semibold text-fg">{TEXT.correction.controls}</h2>
          <dl className="flex flex-col gap-4">
            <DetailItem label={TEXT.correction.route} value={cycle.route} />
            <DetailItem label={TEXT.correction.version} value={cycle.correctedVersion} />
            <DetailItem label={TEXT.correction.deadline} value={cycle.deadline} danger />
          </dl>
          <Button
            variant="secondary"
            className="w-fit"
            onClick={() => toast.info(TEXT.correction.viewThesis, 'No corrected thesis preview is attached to this local mock record.')}
          >
            {TEXT.correction.viewThesis}
          </Button>
        </Card>
      </div>
      <Card padding="lg" muted>
        <h2 className="text-body font-semibold text-fg">{TEXT.correction.historyTitle}</h2>
        <p className="mt-2 text-caption text-fg-muted">{TEXT.correction.historyDescription}</p>
      </Card>
    </div>
  );
}

export function GraduateSchoolPostDefenseCorrectionClearance({ caseId }: { caseId: string }) {
  const { correctionClearances } = useGraduateSchoolWorkflow();
  const record = correctionClearances.find((item) => item.caseId === caseId);
  const toast = useToast();
  if (!record) return notFound();

  const handleClear = () => {
    const result = clearPostDefenseCorrections(caseId);
    if (!result.ok) {
      toast.warning(TEXT.correction.clearanceTitle, result.message);
      return;
    }
    toast.success(TEXT.correction.cleared);
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.correction.clearanceTitle}
        description={TEXT.correction.clearanceDescription}
        breadcrumbs={[
          { label: TEXT.cases.title, to: PATHS.graduateSchool.researchCases },
          { label: record.student, to: buildPath(PATHS.graduateSchool.researchCase, { caseId }) },
          { label: TEXT.correction.clearanceTitle },
        ]}
        actions={
          <StatusBadge tone="success">
            {record.cleared ? TEXT.correction.cleared : 'Supervisor verified'}
          </StatusBadge>
        }
      />
      <Card padding="lg">
        <p className="text-caption font-medium text-fg-muted uppercase">{record.defenseAttempt}</p>
        <h2 className="mt-3 text-section font-semibold text-fg">{record.outcome}</h2>
        <p className="mt-3 text-body text-fg-muted">
          Defense {record.defenseDate} · panel correction items: {record.panelItems} · corrected final thesis submitted {record.submittedDate}
        </p>
      </Card>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(16rem,1fr)]">
        <Card padding="lg">
          <h2 className="mb-5 text-body font-semibold text-fg">{TEXT.correction.evidence}</h2>
          <ul className="flex flex-col gap-4">
            {record.evidence.map((item) => (
              <li key={item.label} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(6rem,auto)]">
                <span className="text-caption text-fg-muted">{item.label}</span>
                <span className="text-body font-medium text-success">{item.status}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-border pt-4">
            <DetailItem label="Corrected final thesis" value="Final Thesis v5" />
            <div className="mt-4">
              <DetailItem label="Internal supervisor verification" value={record.supervisor} />
            </div>
          </div>
        </Card>
        <Card padding="lg" className="border-info/20 bg-info-soft">
          <h2 className="text-body font-semibold text-info">{TEXT.correction.meaning}</h2>
          <p className="mt-4 text-body text-fg">{TEXT.correction.clearanceMeaning}</p>
          <p className="mt-6 text-caption font-medium text-primary">{TEXT.correction.next}</p>
        </Card>
      </div>
      <div className="flex justify-end">
        <Button onClick={handleClear} disabled={record.cleared}>
          {record.cleared ? TEXT.correction.cleared : TEXT.correction.clear}
        </Button>
      </div>
    </div>
  );
}

export function GraduateSchoolAcademicFinalApproval({ caseId }: { caseId: string }) {
  const { finalApprovals } = useGraduateSchoolWorkflow();
  const record = finalApprovals.find((item) => item.caseId === caseId);
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  if (!record) return notFound();

  const handleGrant = () => {
    const result = grantAcademicFinalApproval(caseId);
    if (!result.ok) {
      toast.warning(TEXT.finalApproval.title, result.message);
      return;
    }
    toast.success(TEXT.finalApproval.granted);
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.finalApproval.title}
        description={TEXT.finalApproval.description}
        breadcrumbs={[
          { label: TEXT.cases.title, to: PATHS.graduateSchool.researchCases },
          { label: record.student, to: buildPath(PATHS.graduateSchool.researchCase, { caseId }) },
          { label: TEXT.finalApproval.title },
        ]}
        actions={<StatusBadge tone="success">{record.granted ? TEXT.finalApproval.granted : TEXT.finalApproval.ready}</StatusBadge>}
      />
      <Card padding="lg">
        <h2 className="mb-5 text-body font-semibold text-fg">{TEXT.finalApproval.checklist}</h2>
        <ul className="flex flex-col gap-4">
          {record.items.map((item) => (
            <li key={item.label} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(10rem,auto)] sm:items-center">
              <span className="text-body text-fg">{item.label}</span>
              <StatusBadge tone={item.complete ? (item.label === 'Authoritative final thesis' ? 'info' : 'success') : 'danger'}>
                {item.value}
              </StatusBadge>
            </li>
          ))}
        </ul>
      </Card>
      <Card padding="lg" className="border-info/20 bg-info-soft">
        <h2 className="text-body font-semibold text-info">{TEXT.finalApproval.boundary}</h2>
        <p className="mt-3 text-body text-fg">{TEXT.finalApproval.boundaryDescription}</p>
      </Card>
      <Card padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-caption text-fg-muted">{TEXT.finalApproval.grantDescription}</p>
        <Button onClick={() => setConfirmOpen(true)} disabled={record.granted || record.items.some((item) => !item.complete)}>
          {record.granted ? TEXT.finalApproval.granted : TEXT.finalApproval.grant}
        </Button>
      </Card>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          handleGrant();
          setConfirmOpen(false);
        }}
        title="Grant academic final approval?"
        description={`This closes the academic research workflow for ${record.student} against the authoritative final thesis. It does not publish the repository record or graduate the student.`}
        tone="warning"
        icon="warning"
        summary="Next stage after approval: Repository processing · Graduation remains a separate explicit institutional action."
        summaryTone="info"
        confirmLabel="Approve"
      />
    </div>
  );
}

function DetailItem({ label, value, danger = false }: { label: string; value: string; danger?: boolean }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:items-baseline">
      <dt className="text-caption text-fg-muted">{label}</dt>
      <dd className={danger ? 'text-body font-medium text-danger' : 'text-body font-medium text-fg'}>{value}</dd>
    </div>
  );
}
