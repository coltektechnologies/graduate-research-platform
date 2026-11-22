import { Link } from 'react-router-dom';
import { buildPath, PATHS } from '@/app/router/paths';
import { Button, Card, PageHeader, StatusBadge, buttonClasses } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { DEFENSE_SESSIONS } from '../content';

export function DefenseSessionDetail({ sessionId }: { sessionId: string }) {
  const toast = useToast();
  const session = DEFENSE_SESSIONS.find((item) => item.id === sessionId) ?? DEFENSE_SESSIONS[0]!;

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={`${session.date} Defense Session`}
        description={`${session.venue} · 09:00–15:30 GMT · 2026/2027`}
        breadcrumbs={[
          { label: 'Defenses', to: PATHS.examination.defenses },
          { label: session.id },
        ]}
        actions={<StatusBadge tone={session.status === 'Published' ? 'success' : 'info'}>{session.status}</StatusBadge>}
      />
      <Card padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-body font-semibold text-fg">{session.students.length} scheduled students</h2>
          <p className="mt-2 text-caption text-fg-muted">Default 45-minute slots · lunch break 12:30–13:15 · panel assigned</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => toast.info('Session actions', 'Publish, postpone and cancel actions are available for this local session.')}>
          Session actions
        </Button>
      </Card>
      <h2 className="text-section font-semibold text-fg">Published schedule</h2>
      <ul className="flex flex-col gap-4">
        {session.students.map((student) => (
          <li key={student.id}>
            <Card padding="md" className="grid gap-3 md:grid-cols-[5.5rem_minmax(10rem,1fr)_minmax(8rem,1fr)_6rem_7.5rem_7.5rem] md:items-center">
              <span className="text-body font-medium text-fg">{student.time}</span>
              <h3 className="text-body font-semibold text-fg">{student.name}</h3>
              <p className="text-caption text-fg-muted">{student.thesisVersion}</p>
              <p className="text-caption text-fg">{student.panel}</p>
              <StatusBadge tone={student.status === 'Completed' ? 'info' : 'success'}>{student.status}</StatusBadge>
              <Link
                to={buildPath(PATHS.examination.defenseOutcome, { sessionId: session.id, studentId: student.id })}
                className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
              >
                Open student
              </Link>
            </Card>
          </li>
        ))}
      </ul>
      <Card padding="lg" muted>
        <p className="text-caption text-fg-muted">Published 8 Nov 2026 · notifications sent · all listed conflicts cleared. Individual schedules preserve this published session event.</p>
      </Card>
    </div>
  );
}
