import { useQuery, type QueryResult } from '@/shared/hooks/useQuery';
import {
  getResearchCaseTitle,
  type ResearchCaseTitleView,
} from '../api/researchCasesApi';

export function useResearchCaseTitle(caseId: string): QueryResult<ResearchCaseTitleView> {
  return useQuery<ResearchCaseTitleView>(
    `graduate-school:research-case-title:${caseId}`,
    () => getResearchCaseTitle(caseId),
  );
}
