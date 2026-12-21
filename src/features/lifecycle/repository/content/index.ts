/* Repository discovery text (Figma S15, S16, AI10). Owner: Developer B. */

export const SEARCH_TEXT = {
  title: 'Repository',
  description: 'Discover completed institutional research.',
  search: 'Search title, student, supervisor, keyword or research area',
  submit: 'Search',
  filters: 'Filters',
  hideFilters: 'Hide filters',
  programme: 'Programme',
  year: 'Year',
  access: 'Access',
  allProgrammes: 'All programmes',
  allYears: 'All years',
  allAccess: 'Any access',
  clear: 'Clear filters',
  results: (n: number) => `${n} ${n === 1 ? 'result' : 'results'}`,
  view: 'View record',
  emptyTitle: 'No repository records yet',
  emptyText: 'Completed theses appear here once the Graduate School publishes them.',
} as const;

export const RECORD_TEXT = {
  title: 'Repository record',
  meta: (programme: string, institution: string, year: number) => `${programme} · ${institution} · ${year}`,
  supervisors: (names: string) => `Supervisors: ${names}`,
  keywords: (words: string) => `Keywords: ${words}`,
  download: 'Download thesis',
  embargoed: 'Download unavailable during embargo',
  abstract: 'Abstract',
  access: 'Access & visibility',
  accessText: {
    open: 'This record is published for open access. Download availability follows the repository visibility policy.',
    institution: 'This record is available to members of the institution. Download availability follows the repository visibility policy.',
    embargoed: 'This record is under embargo. Its metadata is visible, but the thesis file cannot be downloaded until the embargo lifts.',
  },
  completion: 'Completion context',
  completionText: (completed: string, published: string) => `Academic completion recorded ${completed} · Repository published ${published}.`,
  publicationText: (published: string) => `Repository published ${published}.`,
  downloaded: 'Download started',
  downloadFailed: 'Download unavailable',
} as const;
