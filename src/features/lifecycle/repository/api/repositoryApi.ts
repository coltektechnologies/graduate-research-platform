import { dataChanges, mockMutation, mockQuery, MockRequestError } from '@/mocks';
import { repositoryRecordsTable } from '@/mocks/lifecycle';
import type { RepositoryRecord, StoredFile } from '@/shared/types/lifecycle';
import type { SessionUser } from '@/shared/types/platform';
import type { RepositoryFilters } from '@/features/lifecycle/repository/types';

/*
 * Institutional repository discovery for students and internal academics.
 * Backed by the mock store until ENDPOINTS.examination.repository is live.
 */

export const subscribeToRepository = dataChanges.subscribe;

const searchText = (record: RepositoryRecord) =>
  [record.title, record.author, record.programme, record.department, String(record.year), ...record.supervisors, ...record.keywords].join(' ').toLowerCase();

/** Records in the caller's institution matching the filters, newest first. */
export const searchRepository = (user: SessionUser, filters: RepositoryFilters): Promise<RepositoryRecord[]> =>
  mockQuery(
    () => {
      // Repository discovery is scoped to the caller's institution.
      if (!user.institutionId) return [];
      const terms = filters.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
      return repositoryRecordsTable
        .list()
        .filter((record) => terms.every((term) => searchText(record).includes(term)))
        .filter((record) => filters.programme === 'all' || record.programme === filters.programme)
        .filter((record) => filters.year === 'all' || String(record.year) === filters.year)
        .filter((record) => filters.access === 'all' || record.access === filters.access)
        .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
    },
    { empty: () => [] },
  );

/** Options for the filter menus, built from every record. */
export const getRepositoryFacets = (): Promise<{ programmes: string[]; years: string[] }> =>
  mockQuery(() => {
    const records = repositoryRecordsTable.list();
    return {
      programmes: [...new Set(records.map((record) => record.programme))].sort(),
      years: [...new Set(records.map((record) => String(record.year)))].sort().reverse(),
    };
  });

export const getRepositoryRecord = (recordId: string): Promise<RepositoryRecord> =>
  mockQuery(() => {
    const record = repositoryRecordsTable.find(recordId);
    if (!record) throw new MockRequestError('Repository record not found.');
    return record;
  });

/** Checks download rights. Embargoed records cannot be downloaded until the embargo lifts. */
export const requestRecordDownload = (user: SessionUser, recordId: string): Promise<StoredFile> =>
  mockMutation(() => {
    const record = repositoryRecordsTable.find(recordId);
    if (!record) throw new MockRequestError('Repository record not found.');
    if (record.access === 'embargoed') throw new MockRequestError('This thesis is under embargo. Only the record metadata is available.');
    if (record.access === 'institution' && !user.institutionId) throw new MockRequestError('This thesis is available to institution members only.');
    return record.file;
  });
