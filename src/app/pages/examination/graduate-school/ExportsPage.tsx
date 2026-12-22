import { useState } from 'react';
import { Button, Card, PageHeader, Select } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';

const reportOptions = [
  { value: 'pipeline', label: 'Research pipeline summary' },
  { value: 'defense', label: 'Defense schedule and outcomes' },
  { value: 'repository', label: 'Repository processing status' },
];

export default function ExportsPage() {
  const [report, setReport] = useState(reportOptions[0]!.value);
  const toast = useToast();

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title="Operational exports" description="Prepare a scoped export from local Graduate School sample data." />
      <Card padding="lg" className="flex max-w-2xl flex-col items-start gap-5">
        <Select
          label="Report"
          value={report}
          options={reportOptions}
          onChange={(event) => setReport(event.target.value)}
        />
        <p className="text-caption text-fg-muted">Exports use the current mock records. Backend export jobs and audit records will be connected later.</p>
        <Button onClick={() => toast.success('Mock export prepared', `Selected report: ${reportOptions.find((option) => option.value === report)?.label ?? report}`)}>
          Prepare export
        </Button>
      </Card>
    </div>
  );
}
