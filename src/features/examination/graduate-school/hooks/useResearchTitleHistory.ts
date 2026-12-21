import { useQuery, type QueryResult } from '@/shared/hooks/useQuery';
import {
  listResearchTitleHistory,
  type ResearchTitleHistoryPage,
} from '../api/researchCasesApi';

export function useResearchTitleHistory(
  caseId: string,
  cursor?: string,
  limit = 25,
): QueryResult<ResearchTitleHistoryPage> {
  return useQuery<ResearchTitleHistoryPage>(
    `graduate-school:research-title-history:${caseId}:${limit}:${cursor ?? 'first'}`,
    () => listResearchTitleHistory(caseId, cursor, limit),
  );
}
