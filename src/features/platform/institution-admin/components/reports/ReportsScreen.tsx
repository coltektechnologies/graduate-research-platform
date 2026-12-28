import { useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClasses, Card, PageHeader, Panel, QueryView, SegmentedControl, Select, SkeletonList, Table, type TableColumn } from '@/shared/components/ui';
import { ApiError } from '@/shared/api';
import { useQuery } from '@/shared/hooks/useQuery';
import { getReport, subscribeToReports } from '@/features/platform/institution-admin/api/reportsApi';
import { MANAGEMENT_DATASETS, OPERATIONAL_DATASETS, REPORTS_TEXT, type ReportDataset } from '@/features/platform/institution-admin/content/reports';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = REPORTS_TEXT;
type Family = keyof typeof TEXT.families;

const DATASETS: Record<Family, Record<string, string>> = { operational: OPERATIONAL_DATASETS, management: MANAGEMENT_DATASETS };
const FAMILY_OPTIONS = (Object.keys(TEXT.families) as Family[]).map((value) => ({ value, label: TEXT.families[value] }));
const firstOf = (family: Family) => Object.keys(DATASETS[family])[0] as ReportDataset;

type Row = (string | number)[];

/** Operational and management figures, one report at a time. */
export function ReportsScreen({ links }: LinksProps) {
  const [family, setFamily] = useState<Family>('operational');
  const [dataset, setDataset] = useState<ReportDataset>(firstOf('operational'));
  const report = useQuery(`ia:report:${dataset}`, () => getReport(dataset), subscribeToReports);
  const forbidden = report.error instanceof ApiError && report.error.status === 403;
  const options = Object.entries(DATASETS[family]).map(([value, label]) => ({ value, label }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[{ label: TEXT.breadcrumb, to: links.dashboard }, { label: TEXT.title }]}
        title={TEXT.title}
        description={TEXT.description}
        actions={
          <Link to={links.exports} className={buttonClasses({ variant: 'secondary' })}>
            {TEXT.exportLink}
          </Link>
        }
      />
      <Card className="flex animate-rise flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <SegmentedControl
          ariaLabel={TEXT.familyLabel}
          options={FAMILY_OPTIONS}
          value={family}
          onChange={(next) => {
            setFamily(next);
            setDataset(firstOf(next));
          }}
        />
        <Select label={TEXT.dataset} size="md" containerClassName="md:w-80" options={options} value={dataset} onChange={(e) => setDataset(e.target.value as ReportDataset)} />
      </Card>
      {forbidden ? (
        <Panel tone="info" size="sm" title={TEXT.forbiddenTitle}>
          {TEXT.forbiddenText}
        </Panel>
      ) : (
      <QueryView query={report} loading={<SkeletonList rows={5} />}>
        {(table) => {
          const columns: TableColumn<Row>[] = table.columns.map((header, index) => ({
            key: String(index),
            header,
            align: typeof table.rows[0]?.[index] === 'number' ? 'right' : 'left',
            mobile: index === 0 ? 'title' : 'meta',
            cell: (row) => (typeof row[index] === 'number' ? row[index].toLocaleString() : row[index]),
          }));
          return (
            <div key={dataset} className="flex animate-rise flex-col gap-3">
              <p className="type-caption text-fg-muted">
                {TEXT.total(table.total)}
                {table.scope && table.scope.kind !== 'institution' ? ` · ${TEXT.scopeNote(table.scope.kind)}` : ''}
              </p>
              <Table columns={columns} data={table.rows} rowKey={(row, index) => `${index}-${String(row[0])}`} empty={TEXT.empty} caption={DATASETS[family][dataset]} />
            </div>
          );
        }}
      </QueryView>
      )}
      <Panel size="sm">{TEXT.note}</Panel>
    </div>
  );
}
