import { Link } from 'react-router-dom';
import { buildPath, PATHS } from '@/app/router/paths';
import { Card, PageHeader, StatusBadge, buttonClasses, type BadgeTone } from '@/shared/components/ui';

const records = [
  { caseId: 'GR-2026-0142', student: 'Ama Osei', thesis: 'Final Thesis v5', status: 'Ready for metadata', badge: 'Ready for metadata', tone: 'success' as BadgeTone, note: 'Public proposed', attention: 'Normal' },
  { caseId: 'GR-2026-0098', student: 'Daniel Mensah', thesis: 'Final Thesis v4', status: 'Missing keywords', badge: 'Institution only', tone: 'info' as BadgeTone, note: 'Blocked', attention: 'Blocked' },
  { caseId: 'GR-2026-0181', student: 'Mavis Kusi', thesis: 'Final Thesis v6', status: 'Embargo requested', badge: 'Embargoed', tone: 'warning' as BadgeTone, note: 'Action required', attention: 'Action required' },
  { caseId: 'GR-2026-0099', student: 'Samuel Adu', thesis: 'Final Thesis v3', status: 'Ready for processing', badge: 'Restricted', tone: 'info' as BadgeTone, note: 'Normal', attention: 'Normal' },
];

export function RepositoryProcessing() {
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Repository processing"
        description="Academically approved final theses awaiting archival metadata, visibility and publication processing."
      />
      <ul className="flex flex-col gap-4">
        {records.map((record) => (
          <li key={record.caseId}>
            <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(10rem,1fr)_minmax(10rem,1.1fr)_7.5rem_7.5rem_7rem] md:items-center">
              <div>
                <h2 className="text-body font-semibold text-fg">{record.student}</h2>
                <p className="mt-1 text-caption text-fg-muted">{record.thesis}</p>
              </div>
              <p className="text-caption text-fg">{record.status}</p>
              <StatusBadge tone={record.tone}>{record.badge}</StatusBadge>
              <StatusBadge tone={record.attention === 'Blocked' ? 'danger' : record.attention === 'Action required' ? 'warning' : 'info'}>
                {record.note}
              </StatusBadge>
              <Link
                to={buildPath(PATHS.examination.repositoryProcess, { caseId: record.caseId })}
                className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
              >
                Process
              </Link>
            </Card>
          </li>
        ))}
      </ul>
      <Card padding="lg" muted>
        <p className="text-caption text-fg-muted">
          Only academically approved final theses enter this queue. Repository processing does not reopen or modify the academic final-approval event.
        </p>
      </Card>
    </div>
  );
}
