import { Card, PageHeader, StatusBadge } from '@/shared/components/ui';

const reports = [
  { label: 'Submissions awaiting validation', value: '6', detail: '2 due soon', tone: 'warning' as const },
  { label: 'External reports received', value: '5', detail: '3 ready for processing', tone: 'info' as const },
  { label: 'Defense-ready students', value: '7', detail: '4 not yet scheduled', tone: 'success' as const },
  { label: 'Repository records in progress', value: '5', detail: '1 needs attention', tone: 'warning' as const },
];

export default function ReportsPage() {
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title="Operational reports" description="Mock Graduate School workload and turnaround summaries." />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Graduate School operational metrics">
        {reports.map((report) => (
          <Card key={report.label} padding="md" className="flex min-h-36 flex-col justify-between gap-4">
            <p className="text-caption text-fg-muted">{report.label}</p>
            <div className="flex items-end justify-between gap-3">
              <p className="text-page-title font-bold tabular-nums text-fg">{report.value}</p>
              <StatusBadge tone={report.tone}>{report.detail}</StatusBadge>
            </div>
          </Card>
        ))}
      </section>
      <Card padding="lg" muted>
        <p className="text-caption text-fg-muted">These figures are local sample data and will be replaced by institution-scoped reporting from the backend.</p>
      </Card>
    </div>
  );
}
