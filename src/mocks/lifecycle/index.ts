// Research lifecycle mock store (Figma 06, 07). Owner: Developer B.
// In-memory tables read and written by the lifecycle feature APIs. Replaced by API calls when the backend is ready.
import { createTable } from '@/mocks/db/table';
import type { CorrectionCycle, DepartmentClearance, RepositoryRecord, ResearchCase, Review } from '@/shared/types/lifecycle';
import { SEED_CASES, SEED_CLEARANCES, SEED_CYCLES, SEED_REPOSITORY, SEED_REVIEWS } from './seed';

export const researchCasesTable = createTable<ResearchCase>('Research case', SEED_CASES);
export const reviewsTable = createTable<Review>('Review', SEED_REVIEWS);
export const correctionCyclesTable = createTable<CorrectionCycle>('Correction cycle', SEED_CYCLES);
export const clearancesTable = createTable<DepartmentClearance>('Department clearance', SEED_CLEARANCES);
export const repositoryRecordsTable = createTable<RepositoryRecord>('Repository record', SEED_REPOSITORY);

export { HOD_DEPARTMENTS, STAFF } from './seed';
