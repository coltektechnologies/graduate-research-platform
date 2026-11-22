import { useState, type FormEvent } from 'react';
import { buildPath, PATHS } from '@/app/router/paths';
import { Button, Card, Input, PageHeader, StatusBadge } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { DEFENSE_SESSIONS } from '../content';

export function DefenseSessionActions({ sessionId }: { sessionId: string }) {
  const toast = useToast();
  const session = DEFENSE_SESSIONS.find((item) => item.id === sessionId) ?? DEFENSE_SESSIONS[0]!;
  const [postponeReason, setPostponeReason] = useState('Venue unavailable due to emergency maintenance.');
  const [cancelReason, setCancelReason] = useState('');
  const [completedAction, setCompletedAction] = useState<'Postponed' | 'Cancelled' | null>(null);

  const postpone = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!postponeReason.trim()) {
      toast.warning('Postpone session', 'Enter a reason before postponing the session.');
      return;
    }
    setCompletedAction('Postponed');
    toast.success('Session postponed', 'The published schedule remains preserved until students are rescheduled.');
  };

  const cancel = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cancelReason.trim()) {
      toast.warning('Cancel session', 'A cancellation reason is mandatory.');
      return;
    }
    setCompletedAction('Cancelled');
    toast.success('Session cancelled', 'Cancellation recorded; affected students must be scheduled into another session.');
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Postpone or cancel session"
        description="These are distinct actions. Both preserve the currently published schedule as a historical event."
        breadcrumbs={[
          { label: 'Defenses', to: PATHS.examination.defenses },
          { label: session.id, to: buildPath(PATHS.examination.defenseSession, { sessionId: session.id }) },
          { label: 'Session actions' },
        ]}
        actions={
          <StatusBadge tone={completedAction ? 'warning' : 'success'}>
            {completedAction ?? `${session.students.length} students affected`}
          </StatusBadge>
        }
      />

      <Card padding="lg">
        <p className="text-micro font-medium text-fg-muted">
          {session.id} · {session.status}
        </p>
        <p className="mt-3 text-body text-fg">
          {session.date} · {session.venue} · {session.students.length} students · 2 panels
        </p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card padding="lg" className="border-warning/30">
          <form className="flex h-full flex-col gap-5" onSubmit={postpone}>
            <h2 className="text-body font-semibold text-warning">Postpone session</h2>
            <p className="text-body text-fg-muted">
              Use when the defense will happen later. The old published schedule remains history, and the session enters a postponed state until rescheduled.
            </p>
            <Input
              label="Reason"
              value={postponeReason}
              onChange={(event) => setPostponeReason(event.target.value)}
              required
            />
            <div className="mt-auto">
              <Button type="submit" variant="secondary" disabled={completedAction !== null}>
                {completedAction === 'Postponed' ? 'Session postponed' : 'Postpone session'}
              </Button>
            </div>
          </form>
        </Card>

        <Card padding="lg" className="border-danger/20">
          <form className="flex h-full flex-col gap-5" onSubmit={cancel}>
            <h2 className="text-body font-semibold text-danger">Cancel session</h2>
            <p className="text-body text-fg-muted">
              Use only when this session will not proceed. Cancellation is preserved and students must later be scheduled into another session if still eligible.
            </p>
            <Input
              label="Cancellation reason"
              value={cancelReason}
              onChange={(event) => setCancelReason(event.target.value)}
              required
            />
            <div className="mt-auto">
              <Button type="submit" variant="secondary" disabled={completedAction !== null}>
                {completedAction === 'Cancelled' ? 'Session cancelled' : 'Cancel session'}
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <Card padding="lg" muted>
        <h2 className="text-body font-semibold text-fg">Notification preview</h2>
        <p className="mt-3 text-caption text-fg-muted">
          Affected students and panel members: 11 people. Confirmation records the acting officer, reason and previously published session state.
        </p>
      </Card>
    </div>
  );
}
