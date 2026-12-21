import { useQuery, type QueryResult } from '@/shared/hooks/useQuery';
import {
  getResearchCaseTimeline,
  type ResearchCaseTimelinePage,
} from '../api/researchCasesApi';

export function useResearchCaseTimeline(
  caseId: string,
  cursor?: string,
): QueryResult<ResearchCaseTimelinePage> {
  return useQuery<ResearchCaseTimelinePage>(
    `graduate-school:research-case-timeline:${caseId}:${cursor ?? 'first'}`,
    () => getResearchCaseTimeline(caseId, cursor),
  );
}