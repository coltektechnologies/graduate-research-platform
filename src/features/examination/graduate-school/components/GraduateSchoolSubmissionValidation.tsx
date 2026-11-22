import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { Button, Card, Input, PageHeader, StatusBadge, buttonClasses, type BadgeTone } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { updateSubmissionValidation } from '@/mocks/graduateSchoolWorkflows';
import { useGraduateSchoolWorkflow } from '../hooks/useGraduateSchoolWorkflow';
import { WORKFLOW_TEXT as TEXT } from '../content/workflows';
import type { SubmissionValidation, ValidationStatus } from '../types/workflows';

const validationTone: Record<ValidationStatus, BadgeTone> = {
  New: 'info',
  Blocked: 'danger',
  Validated: 'success',
};

const validationNotFound = () => (
  <Card padding="lg" className="flex flex-col items-start gap-4">
    <p className="text-body text-fg-muted">{TEXT.validation.empty}</p>
    <Link to={PATHS.examination.submissionValidation} className={buttonClasses({ variant: 'secondary' })}>
      {TEXT.validation.title}
    </Link>
  </Card>
);

export function GraduateSchoolSubmissionValidation() {
  const { validations } = useGraduateSchoolWorkflow();
  const [status, setStatus] = useState<ValidationStatus>('New');
  const [query, setQuery] = useState('');
  const filtered = validations.filter(
    (item) =>
      item.status === status &&
      `${item.caseId} ${item.student} ${item.thesisVersion}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.validation.title} description={TEXT.validation.description} />
      <div className="grid gap-3 md:grid-cols-[auto_minmax(14rem,1fr)] md:items-center">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={TEXT.validation.title}>
          {TEXT.validation.tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={status === tab}
              onClick={() => setStatus(tab)}
              className={buttonClasses({
                variant: status === tab ? 'subtle' : 'secondary',
                size: 'sm',
                className: 'rounded-pill',
              })}
            >
              {tab}
            </button>
          ))}
        </div>
        <Input
          aria-label={TEXT.validation.search}
          placeholder={TEXT.validation.search}
          leftIcon="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {filtered.length ? (
        <ul className="flex flex-col gap-4">
          {filtered.map((item) => (
            <li key={item.caseId}>
              <ValidationQueueRow item={item} />
            </li>
          ))}
        </ul>
      ) : (
        <Card padding="lg">
          <p className="text-body text-fg-muted">{TEXT.validation.empty}</p>
        </Card>
      )}
      <Card padding="lg" muted>
        <p className="text-caption text-fg-muted">{TEXT.validation.note}</p>
      </Card>
    </div>
  );
}

function ValidationQueueRow({ item }: { item: SubmissionValidation }) {
  const tone = item.status === 'Validated' ? 'success' : item.status === 'Blocked' ? 'danger' : 'neutral';
  return (
    <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(8rem,1fr)_minmax(9rem,1.3fr)_minmax(8rem,1fr)_6rem_7.5rem] md:items-center">
      <div className="min-w-0">
        <p className="text-micro text-fg-muted">{item.caseId}</p>
        <h2 className="mt-2 text-body font-semibold text-fg">{item.student}</h2>
      </div>
      <div>
        <p className="text-body text-fg">{item.thesisVersion}</p>
        <p className="mt-1 text-caption text-fg-muted">{item.submitted}</p>
      </div>
      <StatusBadge tone={tone}>{item.status}</StatusBadge>
      <Link
        to={buildPath(PATHS.examination.submissionValidationDetail, { caseId: item.caseId })}
        className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
      >
        {TEXT.validation.validate}
      </Link>
    </Card>
  );
}

export function GraduateSchoolSubmissionValidationDetail({ caseId }: { caseId: string }) {
  const { validations } = useGraduateSchoolWorkflow();
  const record = validations.find((item) => item.caseId === caseId);
  const toast = useToast();
  const [reason, setReason] = useState('Missing Form 3E — upload required before external dispatch.');
  if (!record) return validationNotFound();

  const handleDecision = (decision: 'validated' | 'blocked') => {
    const result = updateSubmissionValidation(caseId, decision, reason);
    if (!result.ok) {
      toast.warning(TEXT.validation.title, result.message);
      return;
    }
    toast.success(decision === 'validated' ? TEXT.validation.validated : TEXT.validation.blocked);
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={`Validate ${record.thesisVersion}`}
        description={`${record.student} · submitted ${record.submitted.replace('Submitted ', '')}`}
        breadcrumbs={[
          { label: TEXT.cases.title, to: PATHS.lifecycle.researchCases },
          { label: record.caseId, to: buildPath(PATHS.lifecycle.researchCase, { caseId: record.caseId }) },
          { label: TEXT.validation.title },
        ]}
        actions={<StatusBadge tone={validationTone[record.status]}>{record.status === 'New' ? TEXT.validation.awaiting : record.status}</StatusBadge>}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(17rem,1fr)]">
        <Card padding="lg" className="flex flex-col items-start gap-4">
          <div>
            <h2 className="text-body font-semibold text-fg">{record.fileName}</h2>
            <p className="mt-2 text-caption text-fg-muted">PDF · {record.fileSize} · immutable submitted version</p>
          </div>
          <p className="text-body text-fg">{record.fileChecks}</p>
          <Button variant="secondary" onClick={() => toast.info(TEXT.validation.openDocument, 'No document preview is attached to this local mock record.')}>
            {TEXT.validation.openDocument}
          </Button>
          {record.blockReason && <p className="text-caption text-danger">{record.blockReason}</p>}
        </Card>
        <Card padding="lg" className="flex min-h-72 flex-col gap-4">
          <h2 className="text-body font-semibold text-fg">{TEXT.validation.checklist}</h2>
          <ul className="flex flex-col gap-4">
            {record.checklist.map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-3">
                <span className="text-caption text-fg">{item.label}</span>
                <StatusBadge tone={item.complete ? 'success' : 'danger'}>
                  {item.complete ? TEXT.validation.complete : TEXT.validation.missing}
                </StatusBadge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card padding="lg">
        <h2 className="text-body font-semibold text-fg">{TEXT.validation.decision}</h2>
        <p className="mt-3 max-w-3xl text-body text-fg-muted">{TEXT.validation.decisionDescription}</p>
        <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center">
          <Input
            aria-label={TEXT.validation.reasonPlaceholder}
            placeholder={TEXT.validation.reasonPlaceholder}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          <Button variant="secondary" onClick={() => handleDecision('blocked')}>
            {TEXT.validation.block}
          </Button>
          <Button onClick={() => handleDecision('validated')} disabled={record.status === 'Validated'}>
            {TEXT.validation.markValidated}
          </Button>
        </div>
      </Card>
    </div>
  );
}
