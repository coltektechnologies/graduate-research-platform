import { ENDPOINTS, gale } from '@/shared/api';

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

export async function getDashboardCounts(institutionId: string): Promise<DashboardCounts> {
  const [cases, attention] = await Promise.all([
    getOperationalCounts(institutionId, 'research_cases'),
    getOperationalCounts(institutionId, 'research_attention'),
  ]);
  return { stages: countByStatus(cases), attention: countByStatus(attention) };
}
