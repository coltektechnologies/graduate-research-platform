import { dataChanges, mockMutation, mockQuery, MockRequestError } from '@/mocks';
import { repositoryRecordsTable } from '@/mocks/lifecycle';
import { ENDPOINTS, gale, resolveInstitutionId } from '@/shared/api';
import { APP_CONFIG } from '@/shared/config/app';
import type { RepositoryRecord, StoredFile } from '@/shared/types/lifecycle';
import type { SessionUser } from '@/shared/types/platform';
import type { RepositoryFacet, RepositoryFilters } from '@/features/lifecycle/repository/types';

interface RepositoryListDto {
  id: string;
  institutionId: string;
  title: string;
  studentName: string;
  programmeId: string;
  programmeName: string;
  status: string;
  visibility: string;
  effectiveVisibility: string;
  embargoUntil: string | null;
  createdAt: string;
  availableActions: string[];
}

interface RepositoryListPage {
  items: RepositoryListDto[];
  total: number;
  page: { count: number; hasNextPage: boolean; nextCursor: string | null };
}

interface RepositoryDetailDto {
  id: string;
  institutionId: string;
  institutionName: string;
  title: string;
  studentName: string;
  programmeId: string;
  programmeName: string;
  departmentName: string;
  supervisors: { name: string; responsibility: string }[];
  academicYearId: string;
  academicYearLabel: string;
  abstract: string;
  keywords: string[];
  status: string;
  visibility: string;
  effectiveVisibility: string;
  embargoUntil: string | null;
  publishedAt: string | null;
  downloadAvailable: boolean;
}

interface RepositoryDownloadDto {
  recordId: string;
  fileVersionId: string;
  downloadUrl: string;
  expiresAt: string;
}

const PAGE_SIZE = 100;
const OPEN_ACCESS = 'public';

export const subscribeToRepository = dataChanges.subscribe;

const searchText = (record: RepositoryRecord) =>
  [record.title, record.author, record.programme, record.department, String(record.year), ...record.supervisors, ...record.keywords].join(' ').toLowerCase();

const requireInstitution = async (): Promise<string> => {
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('Select an institution workspace to browse repository records.');
  return institutionId;
};

const toAccess = (visibility: string): RepositoryRecord['access'] =>
  visibility === OPEN_ACCESS ? 'open' : visibility === 'institution' ? 'institution' : 'embargoed';

const toYear = (academicYearLabel: string): number => {
  const year = academicYearLabel.match(/\d{4}/)?.[0];
  return year ? Number(year) : 0;
};

const toListRecord = (item: RepositoryListDto): RepositoryRecord => ({
  id: item.id,
  title: item.title,
  author: item.studentName,
  programme: item.programmeName,
  department: '',
  institution: '',
  year: item.createdAt ? new Date(item.createdAt).getUTCFullYear() : 0,
  supervisors: [],
  keywords: [],
  abstract: '',
  access: toAccess(item.effectiveVisibility),
  completedAt: null,
  publishedAt: item.createdAt,
  academicYearId: null,
  academicYearLabel: null,
  downloadAvailable: item.availableActions.includes('download'),
  file: null,
});

const toDetailRecord = (item: RepositoryDetailDto): RepositoryRecord => ({
  id: item.id,
  title: item.title,
  author: item.studentName,
  programme: item.programmeName,
  department: item.departmentName,
  institution: item.institutionName,
  year: toYear(item.academicYearLabel),
  supervisors: item.supervisors.map((supervisor) => supervisor.name),
  keywords: item.keywords,
  abstract: item.abstract,
  access: toAccess(item.effectiveVisibility),
  completedAt: null,
  publishedAt: item.publishedAt ?? '',
  academicYearId: item.academicYearId,
  academicYearLabel: item.academicYearLabel,
  downloadAvailable: item.downloadAvailable,
  file: null,
});

const listBackendRecords = async (
  institutionId: string,
  filters: RepositoryFilters = { query: '', programme: 'all', year: 'all', access: 'all' },
): Promise<RepositoryListDto[]> => {
  const items: RepositoryListDto[] = [];
  let cursor: string | undefined;
  for (;;) {
    const page = await gale<RepositoryListPage>(ENDPOINTS.examination.repository.list, {
      institutionId,
      query: {
        institutionId,
        q: filters.query.trim() || undefined,
        programmeId: filters.programme === 'all' ? undefined : filters.programme,
        academicYearId: filters.year === 'all' ? undefined : filters.year,
        visibility: filters.access === 'all' ? undefined : filters.access === 'open' ? OPEN_ACCESS : filters.access,
        status: 'published',
        limit: PAGE_SIZE,
        cursor,
      },
    });
    items.push(...page.items);
    if (!page.page.hasNextPage || !page.page.nextCursor) return items;
    cursor = page.page.nextCursor;
  }
};

const getBackendRecord = async (institutionId: string, recordId: string): Promise<RepositoryDetailDto> =>
  gale<RepositoryDetailDto>(ENDPOINTS.examination.repository.detail(recordId), {
    institutionId,
    query: { institutionId },
  });

/** Repository records visible to this institution, newest first. */
export const searchRepository = async (user: SessionUser, filters: RepositoryFilters): Promise<RepositoryRecord[]> => {
  if (!APP_CONFIG.useMocks) {
    const institutionId = await requireInstitution();
    const items = await listBackendRecords(institutionId, filters);
    return items.map(toListRecord).sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
  }

  return mockQuery(
    () => {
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
};

/** Programme and academic-year filter options supported by the repository API. */
export const getRepositoryFacets = async (): Promise<{ programmes: RepositoryFacet[]; years: RepositoryFacet[] }> => {
  if (APP_CONFIG.useMocks) {
    return mockQuery(() => {
      const records = repositoryRecordsTable.list();
      return {
        programmes: [...new Set(records.map((record) => record.programme))].sort().map((value) => ({ value, label: value })),
        years: [...new Set(records.map((record) => String(record.year)))].sort().reverse().map((value) => ({ value, label: value })),
      };
    });
  }

  const institutionId = await requireInstitution();
  const items = await listBackendRecords(institutionId);
  const programmes = new Map<string, string>();
  for (const item of items) programmes.set(item.programmeId, item.programmeName);

  // The list response omits academic-year IDs/labels, so read detail records to
  // construct valid options for the API's academicYearId filter.
  const years = new Map<string, string>();
  const concurrency = 6;
  for (let index = 0; index < items.length; index += concurrency) {
    const batch = items.slice(index, index + concurrency);
    const details = await Promise.all(batch.map((item) => getBackendRecord(institutionId, item.id)));
    for (const detail of details) years.set(detail.academicYearId, detail.academicYearLabel);
  }

  return {
    programmes: [...programmes].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label)),
    years: [...years].map(([value, label]) => ({ value, label })).sort((a, b) => b.label.localeCompare(a.label)),
  };
};

export const getRepositoryRecord = async (recordId: string): Promise<RepositoryRecord> => {
  if (!APP_CONFIG.useMocks) return toDetailRecord(await getBackendRecord(await requireInstitution(), recordId));
  return mockQuery(() => {
    const record = repositoryRecordsTable.find(recordId);
    if (!record) throw new MockRequestError('Repository record not found.');
    return record;
  });
};

/** Returns mock file metadata or opens the backend's short-lived signed URL. */
export const requestRecordDownload = async (user: SessionUser, recordId: string): Promise<StoredFile | null> => {
  if (APP_CONFIG.useMocks) {
    return mockMutation(() => {
      const record = repositoryRecordsTable.find(recordId);
      if (!record) throw new MockRequestError('Repository record not found.');
      if (record.access === 'embargoed') throw new MockRequestError('This thesis is under embargo. Only the record metadata is available.');
      if (record.access === 'institution' && !user.institutionId) throw new MockRequestError('This thesis is available to institution members only.');
      return record.file;
    });
  }

  const institutionId = await requireInstitution();
  const result = await gale<RepositoryDownloadDto>(ENDPOINTS.examination.repository.download(recordId), {
    institutionId,
    query: { institutionId },
  });
  window.location.assign(result.downloadUrl);
  return null;
};
