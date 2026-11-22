import { useState, type FormEvent } from 'react';
import { Button, Card, Dialog, Input, MetricCard, PageHeader, StatusBadge } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';

const defenseReadyStudents = [
  {
    id: 'ama-osei',
    name: 'Ama Osei',
    programme: 'MPhil Computer Science',
    thesisVersion: 'Final Thesis v4',
    status: 'Ready',
  },
  {
    id: 'mavis-kusi',
    name: 'Mavis Kusi',
    programme: 'PhD Computer Science',
    thesisVersion: 'Final Thesis v5',
    status: 'Ready',
  },
  {
    id: 'samuel-adu',
    name: 'Samuel Adu',
    programme: 'MPhil Data Science',
    thesisVersion: 'Final Thesis v3',
    status: 'Panel pending',
  },
] as const;

export function DefensesOverview() {
  const toast = useToast();
  const [sessionDialogOpen, setSessionDialogOpen] = useState(false);
  const [sessionDate, setSessionDate] = useState('2026-11-24');
  const [sessionVenue, setSessionVenue] = useState('Conference Room 2');
  const [sessionTime, setSessionTime] = useState('09:00');

  const createSession = () => {
    setSessionDialogOpen(true);
  };

  const publishSession = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!sessionDate || !sessionVenue || !sessionTime) return;
    setSessionDialogOpen(false);
    toast.success('Defense session created', `${sessionDate} · ${sessionVenue} · ${sessionTime}`);
  };

  const openSession = () => {
    toast.info('Defense session', 'The selected defense session is ready to open.');
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Defenses"
        description="Readiness, scheduling, published sessions and outcome follow-up."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Eligible unscheduled" value={7} delta="Add to session" />
        <MetricCard label="Upcoming sessions" value={3} delta="Next 24 Nov" />
        <MetricCard label="Outcomes pending" value={4} delta="Record results" />
        <MetricCard label="Post-defense work" value={2} delta="Corrections active" />
      </div>

      <section className="flex flex-col gap-4" aria-labelledby="defense-ready-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="defense-ready-heading" className="text-section font-semibold text-fg">
            Defense-ready students
          </h2>
          <Button size="sm" onClick={createSession}>Create session</Button>
        </div>
        <ul className="flex flex-col gap-4">
          {defenseReadyStudents.map((student) => (
            <li key={student.id}>
              <Card
                padding="md"
                className="grid gap-3 md:grid-cols-[minmax(10rem,1fr)_minmax(10rem,1.2fr)_minmax(8rem,1fr)_7.5rem] md:items-center"
              >
                <h3 className="text-body font-semibold text-fg">{student.name}</h3>
                <p className="text-caption text-fg-muted">{student.programme}</p>
                <p className="text-caption text-fg">{student.thesisVersion}</p>
                <StatusBadge
                  tone={student.status === 'Ready' ? 'success' : 'warning'}
                  className="w-fit justify-self-end"
                >
                  {student.status}
                </StatusBadge>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <Card padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-body font-semibold text-info">Next published session</h2>
          <p className="mt-3 text-caption text-fg">
            24 Nov 2026 · Conference Room 2 · 09:00–15:30 GMT
          </p>
          <p className="mt-1 text-caption text-fg-muted">8 students</p>
        </div>
        <Button variant="secondary" size="sm" onClick={openSession}>Open session</Button>
      </Card>

      <Dialog
        open={sessionDialogOpen}
        onClose={() => setSessionDialogOpen(false)}
        title="Create defense session"
        description="Set the date, venue and start time for a panel session."
        size="md"
        footer={null}
      >
        <form className="flex flex-col gap-4" onSubmit={publishSession}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Session date"
              type="date"
              value={sessionDate}
              onChange={(event) => setSessionDate(event.target.value)}
              required
            />
            <Input
              label="Start time"
              type="time"
              value={sessionTime}
              onChange={(event) => setSessionTime(event.target.value)}
              required
            />
          </div>
          <Input
            label="Venue"
            value={sessionVenue}
            onChange={(event) => setSessionVenue(event.target.value)}
            required
          />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => setSessionDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!sessionDate || !sessionVenue || !sessionTime}>
              Create session
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
