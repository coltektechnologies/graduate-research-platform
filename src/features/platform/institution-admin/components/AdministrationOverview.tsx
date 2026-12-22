import { Link } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { Card, PageHeader, buttonClasses } from '@/shared/components/ui';

export interface AdministrationOverviewLinks {
  reports: string;
  escalations: string;
  exports: string;
  support: string;
}

export function AdministrationOverview({ links }: { links?: AdministrationOverviewLinks } = {}) {
  const destinations: AdministrationOverviewLinks = links ?? {
    reports: '/app/admin/reports',
    escalations: '/app/admin/escalations',
    exports: '/app/admin/exports',
    support: PATHS.platform.support,
  };
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Administration"
        description="Operational reporting, deadlines, exports and support access for your granted scopes."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <AdminCard
          title="Operational reports"
          description="Stage distribution, turnaround, overdue reviews and defense/completion metrics."
          action="Open reports"
          to={destinations.reports}
        />
        <AdminCard
          title="Deadlines & escalations"
          description="Review deadlines, invitation expiry, overdue correction and escalation visibility."
          action="View escalations"
          to={destinations.escalations}
          secondary
        />
        <AdminCard
          title="Exports"
          description="Scoped CSV/PDF operational exports with actor and context controls."
          action="Create export"
          to={destinations.exports}
          secondary
        />
        <AdminCard
          title="Help & support"
          description="Academic/process guidance, official records and technical issue routing."
          action="Open support"
          to={destinations.support}
          secondary
        />
      </div>
      <Card padding="lg" className="border-info/20 bg-info-soft">
        <h2 className="text-body font-semibold text-info">Composable officer roles & scopes</h2>
        <p className="mt-3 text-caption text-fg">
          Graduate School navigation is shared, but available actions depend on the officer's granted functional roles and scopes. Sensitive actions such as reassignment, deadline override and outcome modification are audited.
        </p>
      </Card>
    </div>
  );
}

function AdminCard({
  title,
  description,
  action,
  to,
  secondary = false,
}: {
  title: string;
  description: string;
  action: string;
  to: string;
  secondary?: boolean;
}) {
  return (
    <Card padding="lg" className="flex min-h-44 flex-col items-start">
      <h2 className="text-body font-semibold text-fg">{title}</h2>
      <p className="mt-4 max-w-xl text-caption text-fg-muted">{description}</p>
      <Link
        to={to}
        className={buttonClasses({ variant: secondary ? 'secondary' : 'primary', size: 'sm', className: 'mt-auto' })}
      >
        {action}
      </Link>
    </Card>
  );
}
