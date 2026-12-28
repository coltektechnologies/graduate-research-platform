import { ENDPOINTS, reportScopeQuery, resolveInstitutionId, withReportScope, type ReportScope } from '@/shared/api';
import { APP_CONFIG } from '@/shared/config/app';
import { backendChanges, call, humanise, oneLine } from '@/features/platform/live/request';
import { downloadText } from '@/shared/utils/csv';
import {
  EXPORTS_TEXT,
  MANAGEMENT_DATASETS,
  REMINDER_KINDS,
  REPORTS_TEXT,
  type ReminderKind,
  type ReportDataset,
} from '@/features/platform/institution-admin/content/reports';

/*
 * Reports, CSV exports and reminder rules on the Gale backend.
 *
 *   GET   /reports/operational?dataset=   counts by kind and status
 *   GET   /reports/management?dataset=    counts, turnaround metrics or academic years
 *   POST  /exports                        request a private CSV
 *   GET   /exports/{id}                   export status
 *   GET   /exports/{id}/download          the CSV file
 *   GET   /reminders/rules  PATCH /reminders/rules
 */

const API = ENDPOINTS.platform.reports;
const TEXT = REPORTS_TEXT;
const NOT_SELECTED = 'No institution workspace is selected for this tab.';

export const subscribeToReports = backendChanges.subscribe;

const requireInstitution = async (): Promise<string> => {
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error(NOT_SELECTED);
  return institutionId;
};

// ---------------------------------------------------------------- reports

/** A report ready to show as a table and to save as CSV. */
export interface ReportTable {
  columns: string[];
  rows: (string | number)[][];
  total: number;
  /** The organizational scope the figures cover (institution-wide unless the person's report role is narrower). */
  scope?: ReportScope;
}

interface CountRow {
  kind: string;
  status: string;
  count: number;
}

interface MetricRow {
  kind: string;
  sampleSize: number;
  averageHours: number;
  medianHours: number;
  onTimeRate: number | null;
}

interface YearRow {
  academicYearLabel: string | null;
  unassignedReason: keyof typeof TEXT.notAssigned | null;
  count: number;
}

type BackendRow = CountRow | MetricRow | YearRow;

const isMetric = (row: BackendRow): row is MetricRow => 'averageHours' in row;
const isYear = (row: BackendRow): row is YearRow => 'academicYearLabel' in row || 'unassignedReason' in row;

/** Turns backend rows into table columns and cells, whichever shape the report uses. */
const toTable = (items: BackendRow[], total: number): ReportTable => {
  const first = items[0];
  if (first && isMetric(first)) {
    const metrics = items.filter(isMetric);
    return {
      columns: [TEXT.columns.measure, TEXT.columns.sample, TEXT.columns.average, TEXT.columns.median, TEXT.columns.onTime],
      rows: metrics.map((row) => [
        humanise(row.kind),
        row.sampleSize,
        TEXT.hours(row.averageHours),
        TEXT.hours(row.medianHours),
        row.onTimeRate === null ? '—' : TEXT.percent(row.onTimeRate),
      ]),
      total,
    };
  }
  if (first && isYear(first)) {
    const years = items.filter(isYear);
    return {
      columns: [TEXT.columns.year, TEXT.columns.count],
      rows: years.map((row) => [row.academicYearLabel ?? (row.unassignedReason ? TEXT.notAssigned[row.unassignedReason] : '—'), row.count]),
      total,
    };
  }
  const counts = items as CountRow[];
  return {
    columns: [TEXT.columns.kind, TEXT.columns.status, TEXT.columns.count],
    rows: counts.map((row) => [humanise(row.kind), humanise(row.status), row.count]),
    total,
  };
};

const isManagement = (dataset: ReportDataset) => dataset in MANAGEMENT_DATASETS;

const readReport = async (institutionId: string, dataset: ReportDataset, scope: ReportScope) => {
  const path = isManagement(dataset) ? API.management : API.operational;
  const items: BackendRow[] = [];
  let total = 0;
  let after: string | undefined;
  for (let page = 0; page < 10; page += 1) {
    const result = await call<{ items: BackendRow[]; total: number; nextCursor: string | null }>(path, {
      query: { dataset, ...reportScopeQuery(scope), limit: 50, after },
      institutionId,
    });
    items.push(...result.items);
    total = result.total;
    if (!result.nextCursor) break;
    after = result.nextCursor;
  }
  return { items, total };
};

/** Institution-wide when allowed, otherwise the person's own report scope (for example one school). */
const liveReport = async (dataset: ReportDataset): Promise<ReportTable> => {
  const institutionId = await requireInstitution();
  const { scope, result } = await withReportScope(institutionId, (target) => readReport(institutionId, dataset, target));
  return { ...toTable(result.items, result.total), scope };
};

export const getReport = (dataset: ReportDataset): Promise<ReportTable> =>
  liveReport(dataset);

// ---------------------------------------------------------------- exports

export type ExportStatus = keyof typeof EXPORTS_TEXT.states;

export interface ExportJob {
  id: string;
  dataset: ReportDataset;
  status: ExportStatus;
  createdAt: string;
  expiresAt: string;
}

/** Exports requested in this tab. The backend has no list, so they are kept here. */
let jobs: ExportJob[] = [];

const remember = (job: ExportJob) => {
  jobs = [job, ...jobs.filter((item) => item.id !== job.id)];
  backendChanges.notify();
  return job;
};

export const listExports = async (): Promise<ExportJob[]> => {
  
  const institutionId = await requireInstitution();
  const open = jobs.filter((job) => job.status === 'pending' || job.status === 'running');
  const fresh = await Promise.all(open.map((job) => call<ExportJob>(API.exportStatus(job.id), { institutionId }).catch(() => job)));
  fresh.forEach((job) => {
    jobs = jobs.map((item) => (item.id === job.id ? job : item));
  });
  return jobs;
};

export const requestExport = async (dataset: ReportDataset): Promise<ExportJob> => {
  
  const job = await call<ExportJob>(API.exports, {
    method: 'POST',
    body: { dataset, scope: { kind: 'institution' } },
    idempotent: true,
    institutionId: await requireInstitution(),
  });
  return remember(job);
};

/** Saves a ready export. The file comes straight from the backend, not as JSON. */
export const downloadExport = async (job: ExportJob): Promise<void> => {
  const fileName = EXPORTS_TEXT.fileName(job.dataset);
  
  const response = await fetch(`${APP_CONFIG.apiBaseUrl}${API.exportDownload(job.id)}`, {
    credentials: 'include',
    headers: { 'X-Institution-Id': await requireInstitution() },
  });
  if (!response.ok) throw new Error('The export could not be downloaded. Request a new one.');
  downloadText(fileName, await response.text());
};

// ---------------------------------------------------------------- reminder rules

export interface ReminderRule {
  kind: ReminderKind;
  beforeDueDays: number | null;
  overdueRepeatDays: number | null;
  escalateAfterDays: number | null;
  stageAgeDays: number | null;
}

export interface ReminderRules {
  revision: number | null;
  rules: ReminderRule[];
}

const KINDS = Object.keys(REMINDER_KINDS) as ReminderKind[];

/** One row per stage, filled in from the stored rules. */
const fillRules = (stored: ReminderRules): ReminderRules => ({
  revision: stored.revision,
  rules: KINDS.map(
    (kind) => stored.rules.find((rule) => rule.kind === kind) ?? { kind, beforeDueDays: null, overdueRepeatDays: null, escalateAfterDays: null, stageAgeDays: null },
  ),
});

const isEmptyRule = (rule: ReminderRule) => [rule.beforeDueDays, rule.overdueRepeatDays, rule.escalateAfterDays, rule.stageAgeDays].every((value) => value === null);

export const getReminderRules = async (): Promise<ReminderRules> =>
  fillRules(await call<ReminderRules>(API.reminderRules, { institutionId: await requireInstitution() }));

/** Saves every stage at once. Stages with no days are left out, which turns them off. */
export const saveReminderRules = async (rules: ReminderRule[], reason: string, expectedVersion: number | null): Promise<ReminderRules> => {
  const kept = rules.filter((rule) => !isEmptyRule(rule));
  
  const saved = await call<ReminderRules>(
    API.reminderRules,
    { method: 'PATCH', body: { expectedRevision: expectedVersion, rules: kept, reason: oneLine(reason) }, idempotent: true, institutionId: await requireInstitution() },
    expectedVersion ?? undefined,
  );
  backendChanges.notify();
  return fillRules(saved);
};
