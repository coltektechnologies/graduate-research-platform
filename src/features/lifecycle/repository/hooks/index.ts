import { useQuery } from '@/shared/hooks/useQuery';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { getRepositoryFacets, getRepositoryRecord, searchRepository, subscribeToRepository } from '@/features/lifecycle/repository/api/repositoryApi';
import type { RepositoryFilters } from '@/features/lifecycle/repository/types';

export const useRepositorySearch = (filters: RepositoryFilters) => {
  const user = useCurrentUser();
  const context = user.activeContextId ?? user.institutionId ?? 'public';
  const key = `repository:search:${user.id}:${context}:${filters.query}:${filters.programme}:${filters.year}:${filters.access}`;
  return useQuery(key, () => searchRepository(user, filters), subscribeToRepository);
};

export const useRepositoryFacets = () => {
  const user = useCurrentUser();
  const context = user.activeContextId ?? user.institutionId ?? 'public';
  return useQuery(`repository:facets:${user.id}:${context}`, getRepositoryFacets, subscribeToRepository);
};

export const useRepositoryRecord = (recordId: string) => useQuery(`repository:record:${recordId}`, () => getRepositoryRecord(recordId), subscribeToRepository);
