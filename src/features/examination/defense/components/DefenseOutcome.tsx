import { useState, type FormEvent } from 'react';
import { buildPath, PATHS } from '@/app/router/paths';
import { Link } from 'react-router-dom';
import { Button, Card, Input, PageHeader, Select, StatusBadge, buttonClasses } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { DEFENSE_SESSIONS } from '../content';

export function DefenseOutcome({ sessionId, studentId }: { sessionId: string; studentId: string }) {
  const toast = useToast();
  const session = DEFENSE_SESSIONS.find((item) => item.id === sessionId) ?? DEFENSE_SESSIONS[0]!;
  const student = session.students.find((item) => item.id === studentId) ?? session.students[0]!;
  const [recorded, setRecorded] = useState(false);

  const record = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRecorded(true);
    toast.success('Defense outcome recorded', `${student.name} · immutable attempt created`);
  };

  return (
    <form className="flex animate-rise flex-col gap-6" onSubmit={record}>
      <PageHeader
        title="Record defense outcome"
        description={`Defense Attempt 1 · ${session.date} · ${student.time}`}
        breadcrumbs={[
          { label: 'Defenses', to: PATHS.examination.defenses },
          { label: session.id, to: buildPath(PATHS.examination.defenseSession, { sessionId: session.id }) },
          { label: `${student.name} · Outcome` },
        ]}
        actions={<StatusBadge tone={recorded ? 'success' : 'warning'}>{recorded ? 'Outcome recorded' : 'Outcome pending'}</StatusBadge>}
      />
      <Card padding="lg">
        <h2 className="text-body font-semibold text-fg">{student.name} · {student.programme}</h2>
        <p className="mt-4 text-caption text-fg-muted">Defended thesis version: {student.thesisVersion} · Chair Prof. Kofi Mensah · 2 members</p>
      </Card>
      <Card padding="lg">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Attendance" defaultValue="Present" options={[
            { value: 'Present', label: 'Present' },
            { value: 'Absent', label: 'Absent' },
          ]} />
          <Select label="Quorum" defaultValue="Met" options={[
            { value: 'Met', label: 'Met' },
            { value: 'Not met', label: 'Not met' },
          ]} />
          <Select label="Outcome" defaultValue="Pass with Minor Corrections" options={[
            { value: 'Pass', label: 'Pass' },
            { value: 'Pass with Minor Corrections', label: 'Pass with Minor Corrections' },
            { value: 'Re-defense Required', label: 'Re-defense Required' },
            { value: 'Fail', label: 'Fail' },
          ]} />
          <Input label="Correction deadline" type="date" defaultValue="2026-12-08" />
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_20rem]">
          <div className="flex flex-col gap-1.5 text-caption font-medium text-fg">
            <label htmlFor="panel-remarks">Panel remarks</label>
            <textarea
              id="panel-remarks"
              rows={4}
              className="w-full rounded-md border border-border bg-surface px-3.5 py-3 text-body text-fg"
              defaultValue="Minor corrections required in the limitations discussion and presentation of two results tables."
            />
          </div>
          <div className="flex flex-col gap-1.5 text-caption font-medium text-fg">
            Defense report attachment
            <div className="flex min-h-20 items-center rounded-md border border-border px-4 text-caption text-fg-muted">
              defense_report_signed.pdf · 680 KB
            </div>
          </div>
        </div>
      </Card>
      <Card padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-3xl text-caption text-fg-muted">Saving creates the immutable Defense Attempt 1 outcome event. Later attempts remain separate and never overwrite this record or panel remarks.</p>
        <div className="flex flex-wrap justify-end gap-2">
          <Link
            to={buildPath(PATHS.examination.defenseReschedule, { sessionId: session.id, studentId: student.id })}
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            Reschedule
          </Link>
          <Link
            to={buildPath(PATHS.examination.defenseRedefense, { sessionId: session.id, studentId: student.id })}
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            Re-defense
          </Link>
          <Button type="submit" disabled={recorded}>{recorded ? 'Outcome recorded' : 'Record outcome'}</Button>
        </div>
      </Card>
    </form>
  );
}
