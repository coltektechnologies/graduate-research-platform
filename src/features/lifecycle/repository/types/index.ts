import type { RepositoryAccess } from '@/shared/types/lifecycle';

/** Destinations used by the repository screens. Built by the app from its route paths. */
export interface RepositoryLinks {
  search: string;
  record: (recordId: string) => string;
}

export interface LinksProps {
  links: RepositoryLinks;
}

export interface RepositoryFilters {
  query: string;
  programme: string;
  year: string;
  access: RepositoryAccess | 'all';
}

export interface RepositoryFacet {
  value: string;
  label: string;
}
