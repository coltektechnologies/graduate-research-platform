import { useQuery, type QueryResult } from '@/shared/hooks/useQuery';
import { getResearchCase, type ResearchCaseDetail } from '../api/researchCasesApi';

export function useResearchCase(caseId: string): QueryResult<ResearchCaseDetail> {
  return useQuery<ResearchCaseDetail>(
    `graduate-school:research-case:${caseId}`,
    () => getResearchCase(caseId),
  );
}
