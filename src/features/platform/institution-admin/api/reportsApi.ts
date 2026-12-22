import { ENDPOINTS, resolveInstitutionId } from '@/shared/api';
import { APP_CONFIG } from '@/shared/config/app';
import { departmentsTable, membershipsTable, mockMutation, mockQuery, nowIso, programmesTable, schoolsTable, TENANT_ROLES, ticketsTable } from '@/mocks';
import { backendChanges, call, humanise, oneLine, USE_MOCKS } from '@/features/platform/live/request';
import { downloadText, toCsv } from '@/shared/utils/csv';
import {
  EXPORTS_TEXT,
  MANAGEMENT_DATASETS,
  REMINDER_KINDS,
  REPORTS_TEXT,
  type ReminderKind,
  type ReportDataset,
} from '@/features/platform/institution-admin/content/reports';

/*
 * Reports, CSV exports and reminder rules. Calls the Gale backend when
 * VITE_ENABLE_MOCKS=false, otherwise builds figures from the mock store.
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

const liveReport = async (dataset: ReportDataset): Promise<ReportTable> => {
  const institutionId = await requireInstitution();
  const path = isManagement(dataset) ? API.management : API.operational;
  const items: BackendRow[] = [];
  let total = 0;
  let after: string | undefined;
  for (let page = 0; page < 10; page += 1) {
    const result = await call<{ items: BackendRow[]; total: number; nextCursor: string | null }>(path, {
      query: { dataset, scopeKind: 'institution', limit: 100, after },
      institutionId,
    });
    items.push(...result.items);
    total = result.total;
    if (!result.nextCursor) break;
    after = result.nextCursor;
  }
  return toTable(items, total);
};

/** Groups mock records into kind and status counts. */
const countBy = <T>(records: T[], kind: (record: T) => string, status: (record: T) => string): ReportTable => {
  const groups = new Map<string, CountRow>();
  records.forEach((record) => {
    const key = `${kind(record)}|${status(record)}`;
    const row = groups.get(key) ?? { kind: kind(record), status: status(record), count: 0 };
    row.count += 1;
    groups.set(key, row);
  });
  return toTable([...groups.values()], records.length);
};

/** Preview figures from the mock store. Research datasets use a fixed sample. */
const mockReport = (dataset: ReportDataset): ReportTable => {
  if (dataset === 'memberships') {
    return countBy(
      membershipsTable.list().flatMap((member) => member.roleIds.map((roleId) => ({ role: TENANT_ROLES.find((role) => role.id === roleId)?.label ?? roleId, state: member.state }))),
      (row) => row.role,
      (row) => row.state,
    );
  }
  if (dataset === 'academic_structure') {
    const units = [
      ...schoolsTable.list().map((item) => ({ kind: 'school', active: item.active })),
      ...departmentsTable.list().map((item) => ({ kind: 'department', active: item.active })),
      ...programmesTable.list().map((item) => ({ kind: 'programme', active: item.active })),
    ];
    return countBy(units, (row) => row.kind, (row) => (row.active ? 'active' : 'deactivated'));
  }
  if (dataset === 'support') return countBy(ticketsTable.list(), (ticket) => ticket.category, (ticket) => ticket.status);
  if (dataset === 'research_metrics') {
    return toTable(
      [
        { kind: 'internal_review', sampleSize: 18, averageHours: 312, medianHours: 288, onTimeRate: 0.83 },
        { kind: 'external_review', sampleSize: 9, averageHours: 1010, medianHours: 960, onTimeRate: 0.67 },
        { kind: 'correction_verification', sampleSize: 12, averageHours: 140, medianHours: 120, onTimeRate: 0.92 },
      ],
      39,
    );
  }
  if (dataset === 'research_case_years') {
    return toTable(
      [
        { academicYearLabel: '2025/2026', unassignedReason: null, count: 31 },
        { academicYearLabel: '2026/2027', unassignedReason: null, count: 12 },
      ],
      43,
    );
  }
  return toTable(
    [
      { kind: 'masters', status: 'in_progress', count: 21 },
      { kind: 'masters', status: 'completed', count: 8 },
      { kind: 'doctoral', status: 'in_progress', count: 11 },
      { kind: 'doctoral', status: 'completed', count: 3 },
    ],
    43,
  );
};

export const getReport = (dataset: ReportDataset): Promise<ReportTable> =>
  USE_MOCKS ? mockQuery(() => mockReport(dataset), { empty: () => ({ columns: [], rows: [], total: 0 }) }) : liveReport(dataset);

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

const HOUR_MS = 3_600_000;

export const listExports = async (): Promise<ExportJob[]> => {
  if (USE_MOCKS) return mockQuery(() => jobs, { empty: () => [] });
  const institutionId = await requireInstitution();
  const open = jobs.filter((job) => job.status === 'pending' || job.status === 'running');
  const fresh = await Promise.all(open.map((job) => call<ExportJob>(API.exportStatus(job.id), { institutionId }).catch(() => job)));
  fresh.forEach((job) => {
    jobs = jobs.map((item) => (item.id === job.id ? job : item));
  });
  return jobs;
};

export const requestExport = async (dataset: ReportDataset): Promise<ExportJob> => {
  if (USE_MOCKS) {
    return mockMutation(() => {
      const now = nowIso();
      return remember({ id: `exp_${Date.now()}`, dataset, status: 'ready', createdAt: now, expiresAt: new Date(Date.now() + HOUR_MS).toISOString() });
    });
  }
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
  if (USE_MOCKS) {
    const table = mockReport(job.dataset);
    downloadText(fileName, toCsv(table.columns, table.rows));
    return;
  }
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

let mockRules: ReminderRules = {
  revision: 1,
  rules: [
    { kind: 'internal_review', beforeDueDays: 3, overdueRepeatDays: 2, escalateAfterDays: 7, stageAgeDays: null },
    { kind: 'external_report', beforeDueDays: 7, overdueRepeatDays: 7, escalateAfterDays: 14, stageAgeDays: null },
  ],
};

const isEmptyRule = (rule: ReminderRule) => [rule.beforeDueDays, rule.overdueRepeatDays, rule.escalateAfterDays, rule.stageAgeDays].every((value) => value === null);

export const getReminderRules = async (): Promise<ReminderRules> =>
  fillRules(USE_MOCKS ? await mockQuery(() => mockRules) : await call<ReminderRules>(API.reminderRules, { institutionId: await requireInstitution() }));

/** Saves every stage at once. Stages with no days are left out, which turns them off. */
export const saveReminderRules = async (rules: ReminderRule[], reason: string, expectedVersion: number | null): Promise<ReminderRules> => {
  const kept = rules.filter((rule) => !isEmptyRule(rule));
  if (USE_MOCKS) {
    return mockMutation(
      () => {
        mockRules = { revision: (mockRules.revision ?? 0) + 1, rules: kept };
        backendChanges.notify();
        return fillRules(mockRules);
      },
      { expectedVersion: expectedVersion ?? 0, currentVersion: () => mockRules.revision ?? 0 },
    );
  }
  const saved = await call<ReminderRules>(
    API.reminderRules,
    { method: 'PATCH', body: { expectedRevision: expectedVersion, rules: kept, reason: oneLine(reason) }, idempotent: true, institutionId: await requireInstitution() },
    expectedVersion ?? undefined,
  );
  backendChanges.notify();
  return fillRules(saved);
};
