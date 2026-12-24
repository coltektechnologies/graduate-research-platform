import { Link } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { buttonClasses, EmptyState, PageHeader } from '@/shared/components/ui';

/** The backend has no escalation queue yet; overdue counts live in the operational report. */
export default function EscalationsPage() {
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title="Deadlines & escalations" description="Items that need Graduate School follow-up." />
      <EmptyState
        icon="info"
        title="Escalations are not available yet"
        description="The backend does not list escalated items yet. Overdue work by stage is shown in the operational report."
        action={
          <Link to={PATHS.graduateSchool.reporting} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            Open operational report
          </Link>
        }
      />
    </div>
  );
}
