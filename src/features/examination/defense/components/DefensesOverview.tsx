import { Link } from 'react-router-dom';
import { buildPath, PATHS } from '@/app/router/paths';
import { Card, PageHeader, StatusBadge, buttonClasses, type BadgeTone } from '@/shared/components/ui';
import { DEFENSE_SESSIONS } from '../content';

const toneByStatus: Record<string, BadgeTone> = {
  Published: 'success',
  Draft: 'info',
  Completed: 'info',
  Postponed: 'warning',
};

export function DefensesOverview() {
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Defense sessions"
        description="Draft, published, postponed and completed scheduling history."
        actions={
          <Link to={PATHS.examination.defenseCreate} className={buttonClasses({ size: 'sm' })}>
            Create session
          </Link>
        }
      />
      <ul className="flex flex-col gap-4">
        {DEFENSE_SESSIONS.map((session) => (
          <li key={session.id}>
            <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(8rem,1fr)_7.5rem_6.5rem_minmax(10rem,1.5fr)_6rem] md:items-center">
              <div>
                <p className="text-micro text-fg-muted">{session.id}</p>
                <h2 className="mt-2 text-body font-semibold text-fg">{session.date}</h2>
              </div>
              <StatusBadge tone={toneByStatus[session.status]}>{session.status}</StatusBadge>
              <p className="text-caption text-fg-muted">{session.students.length} students</p>
              <p className="text-caption text-fg">{session.venue}</p>
              <Link
                to={buildPath(PATHS.examination.defenseSession, { sessionId: session.id })}
                className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
              >
                Open
              </Link>
            </Card>
          </li>
        ))}
      </ul>
      <Card padding="lg" muted>
        <p className="text-caption text-fg-muted">
          Publishing, postponing or cancelling creates preserved schedule events; old session states are never silently overwritten.
        </p>
      </Card>
    </div>
  );
}
