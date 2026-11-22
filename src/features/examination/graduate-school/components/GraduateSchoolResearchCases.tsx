import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { activateGraduateSchoolCase } from '@/mocks/graduateSchoolWorkflows';
import { Button, Card, Input, PageHeader, Select, StatusBadge, buttonClasses, type BadgeTone } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { useGraduateSchoolStudents } from '../hooks/useGraduateSchoolStudents';
import { useGraduateSchoolWorkflow } from '../hooks/useGraduateSchoolWorkflow';
import { WORKFLOW_TEXT as TEXT } from '../content/workflows';
import type { GraduateSchoolCase, WorkflowAttention } from '../types/workflows';

const attentionTone: Record<WorkflowAttention, BadgeTone> = {
  Normal: 'neutral',
  'Due soon': 'warning',
  Overdue: 'danger',
  'Manual attention': 'warning',
  'Action required': 'info',
};

const caseTimeline = [
  { date: '6 Nov', label: 'External report submitted' },
  { date: '22 Oct', label: 'External assignment accepted' },
  { date: '18 Oct', label: 'Examination Copy v1 dispatched' },
  { date: '16 Oct', label: 'Graduate School validated submission' },
  { date: '10 Oct', label: 'Internal clearance threshold reached' },
] as const;

const notFound = (message: string) => (
  <Card padding="lg" className="flex flex-col items-start gap-4">
    <p className="text-body text-fg-muted">{message}</p>
    <Link to={PATHS.lifecycle.researchCases} className={buttonClasses({ variant: 'secondary' })}>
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
          to={PATHS.lifecycle.activateResearchCase}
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
        to={buildPath(PATHS.lifecycle.researchCase, { caseId: item.id })}
        className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
      >
        {TEXT.cases.open}
      </Link>
    </Card>
  );
}

export function GraduateSchoolResearchCaseDetail({ caseId }: { caseId: string }) {
  const { cases } = useGraduateSchoolWorkflow();
  const item = cases.find((researchCase) => researchCase.id === caseId);
  if (!item) return notFound(TEXT.cases.empty);

  const validationPath = buildPath(PATHS.examination.submissionValidationDetail, { caseId });
  const dispatchPath = buildPath(PATHS.examination.externalAssignmentDetail, { caseId });
  const correctionPath = buildPath(PATHS.lifecycle.correctionCycle, { caseId, cycleId: 1 });
  const clearancePath = buildPath(PATHS.lifecycle.correctionClearance, { caseId });
  const approvalPath = buildPath(PATHS.lifecycle.finalApproval, { caseId });
  const reportPath = buildPath(PATHS.examination.externalReport, { caseId });
  const assignSupervisorsPath = buildPath(PATHS.lifecycle.assignSupervisors, { caseId });

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={item.student}
        description={`${item.programme} · ${item.id}`}
        breadcrumbs={[{ label: TEXT.cases.title, to: PATHS.lifecycle.researchCases }, { label: item.id }]}
        actions={<StatusBadge tone={attentionTone[item.attention]}>{item.stage}</StatusBadge>}
      />
      <Card padding="lg">
        <p className="text-micro font-medium text-fg-muted uppercase">Approved title</p>
        <h2 className="mt-2 text-section font-semibold text-fg">{item.title}</h2>
        <p className="mt-4 text-body font-medium text-fg">Current action owner: {item.owner}</p>
        <p className="mt-2 text-caption text-primary">Next action: {item.nextAction}</p>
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
          <ol className="flex flex-col gap-4">
            {caseTimeline.map((event) => (
              <li key={event.label} className="grid gap-2 sm:grid-cols-[4rem_1fr]">
                <span className="text-caption text-fg-muted">{event.date}</span>
                <span className="text-body text-fg">{event.label}</span>
              </li>
            ))}
          </ol>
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    const id = activateGraduateSchoolCase({
      student: selected.student.name,
      programme: selected.enrolment.programme,
      indexNumber: selected.enrolment.indexNumber,
      academicYear,
      startDate,
      stage,
      owner,
      note,
    });
    toast.success(TEXT.activate.success, `${selected.student.name} · ${id}`);
    void navigate(buildPath(PATHS.lifecycle.researchCase, { caseId: id }));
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
          <Link to={PATHS.lifecycle.researchCases} className={buttonClasses({ variant: 'secondary' })}>
            {TEXT.activate.cancel}
          </Link>
          <Button type="submit" disabled={!selected || !workflow.cases}>
            {TEXT.activate.activate}
          </Button>
        </div>
      </form>
    </div>
  );
}
