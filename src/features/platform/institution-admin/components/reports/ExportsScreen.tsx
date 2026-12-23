import { useState } from 'react';
import { Button, Card, CardHeader, PageHeader, Panel, QueryView, Select, SkeletonList, StatusBadge, type BadgeTone } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useQuery } from '@/shared/hooks/useQuery';
import { useToast } from '@/shared/hooks/useToast';
import { formatDateTime } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { downloadExport, listExports, requestExport, subscribeToReports, type ExportJob, type ExportStatus } from '@/features/platform/institution-admin/api/reportsApi';
import { EXPORTS_TEXT, MANAGEMENT_DATASETS, OPERATIONAL_DATASETS, REPORTS_TEXT, type ReportDataset } from '@/features/platform/institution-admin/content/reports';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = EXPORTS_TEXT;
const LABELS: Record<ReportDataset, string> = { ...OPERATIONAL_DATASETS, ...MANAGEMENT_DATASETS };
/** Turnaround metrics and academic-year counts are read-only reports; the backend does not export them. */
const EXPORTABLE = (Object.keys(LABELS) as ReportDataset[]).filter((dataset) => dataset !== 'research_metrics' && dataset !== 'research_case_years' && dataset !== 'research_workload');
const OPTIONS = EXPORTABLE.map((value) => ({ value, label: LABELS[value] }));

const TONES: Record<ExportStatus, BadgeTone> = { pending: 'neutral', running: 'info', ready: 'success', denied: 'danger', failed: 'danger', expired: 'neutral' };

function ExportRow({ job, index }: { job: ExportJob; index: number }) {
  const toast = useToast();
  const download = useMutation(downloadExport);

  return (
    <li style={staggerStyle(index)} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="type-body-medium text-fg">{LABELS[job.dataset]}</p>
        <p className="type-caption text-fg-muted">
          {TEXT.requestedAt(formatDateTime(job.createdAt))}
          {job.status === 'ready' && ` · ${TEXT.expiresAt(formatDateTime(job.expiresAt))}`}
        </p>
      </div>
      <StatusBadge tone={TONES[job.status]} size="sm" dot>
        {TEXT.states[job.status]}
      </StatusBadge>
      {job.status === 'ready' && (
        <Button
          size="sm"
          variant="secondary"
          leftIcon="download"
          loading={download.pending}
          onClick={() =>
            void download.mutate(job).then(() => {
              toast.success(TEXT.downloaded);
            })
          }
        >
          {TEXT.download}
        </Button>
      )}
    </li>
  );
}

/** Request private CSV exports and download them when ready. */
export function ExportsScreen({ links }: LinksProps) {
  const toast = useToast();
  const exports = useQuery('ia:exports', listExports, subscribeToReports);
  const request = useMutation(requestExport);
  const [dataset, setDataset] = useState<ReportDataset>(EXPORTABLE[0] ?? 'research_cases');

  const onRequest = async () => {
    await request.mutate(dataset);
    toast.success(TEXT.requested, TEXT.requestedDetail);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader breadcrumbs={[{ label: REPORTS_TEXT.breadcrumb, to: links.dashboard }, { label: REPORTS_TEXT.title, to: links.reports }, { label: TEXT.title }]} title={TEXT.title} description={TEXT.description} />
      <Card className="flex animate-rise flex-col gap-4 md:flex-row md:items-end">
        <Select label={TEXT.dataset} size="md" containerClassName="flex-1" options={OPTIONS} value={dataset} onChange={(e) => setDataset(e.target.value)} />
        <Button leftIcon="download" loading={request.pending} onClick={() => void onRequest()}>
          {TEXT.request}
        </Button>
      </Card>
      <Card className="flex animate-rise flex-col gap-4">
        <CardHeader
          className="mb-0"
          title={TEXT.listTitle}
          actions={
            <Button variant="secondary" size="sm" leftIcon="refresh" loading={exports.refreshing} onClick={exports.refetch}>
              {TEXT.refresh}
            </Button>
          }
        />
        <QueryView query={exports} loading={<SkeletonList rows={2} />}>
          {(jobs) =>
            jobs.length === 0 ? (
              <p className="type-caption text-fg-muted">{TEXT.listEmpty}</p>
            ) : (
              <ul className="stagger flex flex-col divide-y divide-border rounded-md border border-border">
                {jobs.map((job, index) => (
                  <ExportRow key={job.id} job={job} index={index} />
                ))}
              </ul>
            )
          }
        </QueryView>
      </Card>
      <Panel size="sm">{TEXT.note}</Panel>
    </div>
  );
}
