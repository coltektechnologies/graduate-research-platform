import { useState } from 'react';
import { buildPath, PATHS } from '@/app/router/paths';
import { Button, Card, PageHeader, StatusBadge } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';

export function RepositoryRecordProcessing({ caseId }: { caseId: string }) {
  const toast = useToast();
  const [published, setPublished] = useState(false);

  const publish = () => {
    setPublished(true);
    toast.success('Repository record published', 'The searchable record is now available according to its access policy.');
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Process repository record"
        description={`Authoritative final thesis: Final Thesis v5 · academically approved 8 Nov 2026`}
        breadcrumbs={[
          { label: 'Repository', to: PATHS.examination.repository },
          { label: 'Ama Osei', to: buildPath(PATHS.examination.repositoryProcess, { caseId }) },
          { label: 'Processing' },
        ]}
        actions={<StatusBadge tone={published ? 'success' : 'warning'}>{published ? 'Published' : 'Not published'}</StatusBadge>}
      />
      <Card padding="lg">
        <h2 className="text-body font-semibold text-fg">Repository metadata</h2>
        <dl className="mt-5 grid gap-5 sm:grid-cols-2">
          <Detail label="Title" value="Adaptive Memory Management for Deep Learning Training" />
          <Detail label="Student" value="Ama Osei" />
          <Detail label="Programme" value="MPhil Computer Science" />
          <Detail label="Award year" value="2026" />
          <Detail label="Keywords" value="checkpointing · deep learning · GPU memory" />
          <Detail label="Visibility" value="Public" />
          <Detail label="Embargo until" value="None" />
          <Detail label="File readiness" value="Final Thesis v5 · verified" />
        </dl>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card padding="lg" className="border-info/20 bg-info-soft">
          <h2 className="text-body font-semibold text-info">Access policy</h2>
          <p className="mt-4 text-body text-fg">
            Visibility may be Public, Institutional-only, Restricted or Embargoed according to institutional policy and case-specific authorization.
          </p>
        </Card>
        <Card padding="lg">
          <h2 className="text-body font-semibold text-fg">Processing status</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            <StatusBadge tone="success">Metadata complete</StatusBadge>
            <StatusBadge tone="success">File ready</StatusBadge>
          </div>
          <p className="mt-5 text-caption text-fg-muted">
            Publishing creates the searchable repository record; later metadata edits do not reopen academic approval.
          </p>
        </Card>
      </div>
      <div className="flex justify-end">
        <Button onClick={publish} disabled={published}>
          {published ? 'Record published' : 'Publish record'}
        </Button>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
      <dt className="text-caption text-fg-muted">{label}</dt>
      <dd className="text-body font-medium text-fg">{value}</dd>
    </div>
  );
}
