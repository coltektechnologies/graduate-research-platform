import { ApiError, ENDPOINTS, gale, galeAll } from '@/shared/api';

export interface ReportCount {
  kind: string;
  status: string;
  count: number;
}

interface ReportPage {
  dataset: string;
  total: number;
  items: ReportCount[];
  nextCursor: string | null;
}

/** All rows of one operational report dataset, grouped by kind and status, in the person's scope. */
export async function getOperationalCounts(institutionId: string, dataset: string): Promise<ReportCount[]> {
  const items: ReportCount[] = [];
  let after: string | undefined;
  for (let page = 0; page < 10; page += 1) {
    const data = await gale<ReportPage>(ENDPOINTS.platform.reports.operational, {
      institutionId,
      query: { dataset, limit: 50, after },
    });
    items.push(...data.items);
    if (!data.nextCursor) break;
    after = data.nextCursor;
  }
  return items;
}

/** Sum of counts by status (for research_cases the status is the case stage). */
export const countByStatus = (items: readonly ReportCount[]): Record<string, number> =>
  items.reduce<Record<string, number>>((totals, item) => {
    totals[item.status] = (totals[item.status] ?? 0) + item.count;
    return totals;
  }, {});

export interface DashboardCounts {
  stages: Record<string, number>;
  attention: Record<string, number>;
}

interface CaseStageRow {
  currentStage: string;
  attention: string;
}

const tally = (values: readonly string[]): Record<string, number> =>
  values.reduce<Record<string, number>>((totals, value) => {
    totals[value] = (totals[value] ?? 0) + 1;
    return totals;
  }, {});

/**
 * Counts from the research cases this person can see. Used when the role may
 * not read operational reports, which need the backend's report role.
 */
async function countVisibleCases(institutionId: string): Promise<DashboardCounts> {
  const rows = await galeAll<CaseStageRow>(ENDPOINTS.lifecycle.cases.list, { institutionId, query: { limit: 100 } }, 20);
  return { stages: tally(rows.map((row) => row.currentStage)), attention: tally(rows.map((row) => row.attention)) };
}

/** Case counts by stage and attention: from the operational report, or from the visible cases when reports are not allowed. */
export async function getDashboardCounts(institutionId: string): Promise<DashboardCounts> {
  try {
    const [cases, attention] = await Promise.all([
      getOperationalCounts(institutionId, 'research_cases'),
      getOperationalCounts(institutionId, 'research_attention'),
    ]);
    return { stages: countByStatus(cases), attention: countByStatus(attention) };
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return countVisibleCases(institutionId);
    throw error;
  }
}
