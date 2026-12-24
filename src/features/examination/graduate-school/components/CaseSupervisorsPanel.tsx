import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { Card, StatusBadge, buttonClasses } from '@/shared/components/ui';
import { useAccess } from '@/shared/hooks/useAccess';
import type { SupervisorAssignment } from '../api/casesApi';
import { CASES_TEXT as TEXT } from '../content/cases';
import { useCaseSupervisors } from '../hooks/useCases';

const responsibilityLabel = (value: SupervisorAssignment['responsibility']) => (value === 'primary' ? TEXT.primary : TEXT.coSupervisor);

/** Current and previous supervisors of a case, with assign and reassign actions for those allowed. */
export function CaseSupervisorsPanel({ caseId }: { caseId: string }) {
  const supervisors = useCaseSupervisors(caseId);
  const access = useAccess();
  const canManage = access.can('supervisor.assign') || access.hasRole('graduate_school_admin');

  if (supervisors.status === 'loading') return null;
  if (supervisors.status === 'error' || !supervisors.data) {
    // Officers without supervisor.view_history cannot read the list; the backend answers 403.
    return null;
  }

  const { current, history } = supervisors.data;
  const past = history.filter((item) => item.endedAt);

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-body font-semibold text-fg">{TEXT.supervisors}</h2>
        {canManage && current.length === 0 && (
          <Link to={buildPath(PATHS.graduateSchool.assignSupervisors, { caseId })} className={buttonClasses({ variant: 'primary', size: 'sm' })}>
            {TEXT.assignSupervisors}
          </Link>
        )}
      </div>

      {current.length === 0 ? (
        <p className="text-caption text-fg-muted">{TEXT.supervisorsEmpty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {current.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="text-body font-medium text-fg">{item.displayName}</p>
                <p className="text-caption text-fg-muted">{item.academicTitle ?? '—'}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge tone={item.responsibility === 'primary' ? 'info' : 'neutral'}>{responsibilityLabel(item.responsibility)}</StatusBadge>
                {canManage && (
                  <Link
                    to={buildPath(PATHS.graduateSchool.reassignSupervisor, { caseId, supervisorId: item.id })}
                    className="text-caption font-medium text-primary hover:text-primary-hover"
                  >
                    {TEXT.reassign}
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {past.length > 0 && (
        <details className="text-caption text-fg-muted">
          <summary className="cursor-pointer font-medium text-fg">{TEXT.past}</summary>
          <ul className="mt-2 flex flex-col gap-2">
            {past.map((item) => (
              <li key={item.id}>
                {item.displayName} · {responsibilityLabel(item.responsibility)} ·{' '}
                {TEXT.endedOn(new Date(item.endedAt ?? '').toLocaleDateString())}
                {item.endReason ? ` — ${item.endReason}` : ''}
              </li>
            ))}
          </ul>
        </details>
      )}
    </Card>
  );
}
