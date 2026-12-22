import { useState, type FormEvent } from 'react';
import { buildPath, PATHS } from '@/app/router/paths';
import { Button, Card, ConfirmDialog, Input, PageHeader, Select, StatusBadge } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { DEFENSE_SESSIONS } from '../content';

export function DefenseReschedule({ sessionId, studentId }: { sessionId: string; studentId: string }) {
  const toast = useToast();
  const session = DEFENSE_SESSIONS.find((item) => item.id === sessionId) ?? DEFENSE_SESSIONS[0]!;
  const student = session.students.find((item) => item.id === studentId) ?? session.students[0]!;
  const [confirmed, setConfirmed] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const reschedule = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setConfirmOpen(true);
  };

  const confirmReschedule = () => {
    setConfirmed(true);
    toast.success('Student rescheduled', `${student.name} moved to 25 Nov 2026 at 11:15`);
    setConfirmOpen(false);
  };

  return (
    <form className="flex animate-rise flex-col gap-6" onSubmit={reschedule}>
      <PageHeader
        title="Reschedule one student"
        description="Move this student's slot without changing other students in the published session."
        breadcrumbs={[
          { label: 'Defenses', to: PATHS.examination.defenses },
          { label: session.id, to: buildPath(PATHS.examination.defenseSession, { sessionId: session.id }) },
          { label: `${student.name} · Reschedule` },
        ]}
        actions={<StatusBadge tone="success">Published session</StatusBadge>}
      />
      <Card padding="lg">
        <h2 className="text-body font-semibold text-fg">Current published slot</h2>
        <p className="mt-4 text-body text-fg">{session.date} · {student.time}–09:45 · {session.venue} · {student.panel}</p>
        <p className="mt-3 text-caption text-fg-muted">This slot remains in the immutable schedule history after rescheduling.</p>
      </Card>
      <Card padding="lg">
        <h2 className="text-body font-semibold text-fg">New slot</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Input label="Date" type="date" defaultValue="2026-11-25" required />
          <Input label="Start time" type="time" defaultValue="11:15" required />
          <Select label="Venue" defaultValue="Conference Room 1" options={[
            { value: 'Conference Room 1', label: 'Conference Room 1' },
            { value: 'Conference Room 2', label: 'Conference Room 2' },
            { value: 'Graduate Seminar Room', label: 'Graduate Seminar Room' },
          ]} />
          <Select label="Panel" defaultValue="Panel A" options={[
            { value: 'Panel A', label: 'Panel A' },
            { value: 'Panel B', label: 'Panel B' },
          ]} />
          <Input containerClassName="sm:col-span-2" label="Reason" defaultValue="Panel chair unavailable for original slot." required />
        </div>
      </Card>
      <Card padding="lg" className="border-info/20 bg-info-soft">
        <h2 className="text-body font-semibold text-info">Impact check</h2>
        <p className="mt-4 text-caption text-fg">No conflicts detected. The other five published slots remain unchanged. Student and affected panel members receive notifications after confirmation.</p>
      </Card>
      <div className="flex justify-end">
        <Button type="submit" disabled={confirmed}>{confirmed ? 'Reschedule confirmed' : 'Confirm reschedule'}</Button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirmReschedule}
        title="Confirm defense schedule change?"
        description="This reschedules one student without changing other published slots. The earlier schedule event remains preserved."
        tone="warning"
        icon="warning"
        summary={`${student.name} · 25 Nov 2026 at 11:15 · No conflicts detected`}
        confirmLabel="Confirm change"
      />
    </form>
  );
}
