import { ENDPOINTS, gale, galeAll } from '@/shared/api';
import { dataChanges } from '@/mocks';

const R = ENDPOINTS.examination.repository;

const changed = <T>(result: T): T => {
  dataChanges.notify();
  return result;
};

export const VISIBILITIES = ['public', 'institution_only', 'restricted', 'embargoed'] as const;
export type Visibility = (typeof VISIBILITIES)[number];

/** An academically approved thesis that has no repository record yet. */
export interface ApprovedThesis {
  caseId: string;
  approvalId: string;
  approvedVersionId: string;
  programmeId: string;
  studentName: string;
  title: string;
  caseRevision: number;
  approvedAt: string;
  availableActions: string[];
}

export interface RecordListItem {
  id: string;
  title: string;
  studentName: string;
  studentIdentifier: string | null;
  programmeName: string;
  departmentName: string;
  status: string;
  visibility: string | null;
  effectiveVisibility: string | null;
  embargoUntil: string | null;
  createdAt: string;
  caseId?: string;
  availableActions: string[];
}

export interface RepositoryFile {
  id?: string;
  ordinal?: number;
  uploadId?: string;
  approvedVersionId?: string | null;
  active?: boolean;
  reason?: string | null;
}

export interface ProcessingRecord {
  id: string;
  institutionName: string;
  title: string;
  studentName: string;
  studentIdentifier: string | null;
  programmeName: string;
  departmentName: string;
  schoolName: string;
  supervisors: { name: string; responsibility: string }[];
  academicYearId: string | null;
  academicYearLabel?: string | null;
  abstract: string | null;
  keywords: string[];
  status: string;
  visibility: string | null;
  effectiveVisibility: string | null;
  embargoUntil: string | null;
  publishedAt: string | null;
  downloadAvailable: boolean;
  caseId?: string;
  revision?: number;
  filename?: string | null;
  sizeBytes?: number | null;
  sha256?: string | null;
  withdrawnAt?: string | null;
  blockedReasons?: string[];
  availableActions?: string[];
  files?: RepositoryFile[];
}

export interface MetadataInput {
  displayTitle: string;
  abstract: string;
  keywords: string[];
  academicYearId: string;
  visibility: Visibility;
  /** ISO timestamp, only for embargoed records. */
  embargoUntil: string | null;
  /** Needed when a published record's visibility changes. */
  reason?: string;
}

export const listApprovedTheses = (institutionId: string, q?: string) =>
  galeAll<ApprovedThesis>(R.processingQueue, { institutionId, query: { q: q?.trim() || undefined, limit: 25 } }, 8);

export const listProcessingRecords = (institutionId: string, filters: { q?: string; status?: string }) =>
  galeAll<RecordListItem>(
    R.list,
    { institutionId, query: { institutionId, q: filters.q?.trim() || undefined, status: filters.status || undefined, limit: 25 } },
    8,
  );

export const getProcessingRecord = (institutionId: string, recordId: string) =>
  gale<ProcessingRecord>(R.detail(recordId), { institutionId, query: { institutionId } });

/** Binds one record to the approved case and exact thesis version. It does not publish anything. */
export const createRecord = (institutionId: string, thesis: ApprovedThesis, idempotencyKey: string) =>
  gale<ProcessingRecord>(R.list, {
    method: 'POST',
    institutionId,
    idempotencyKey,
    body: { caseId: thesis.caseId, approvalId: thesis.approvalId, approvedVersionId: thesis.approvedVersionId },
  }).then(changed);

/** A Ready record goes back to Processing after an edit. */
export const saveMetadata = (institutionId: string, record: ProcessingRecord, input: MetadataInput, idempotencyKey: string) =>
  gale<ProcessingRecord>(R.detail(record.id), {
    method: 'PATCH',
    institutionId,
    idempotencyKey,
    body: {
      expectedRevision: record.revision,
      displayTitle: input.displayTitle.trim(),
      abstract: input.abstract.trim(),
      keywords: input.keywords.map((item) => item.trim()).filter(Boolean),
      academicYearId: input.academicYearId,
      visibility: input.visibility,
      embargoUntil: input.visibility === 'embargoed' ? input.embargoUntil : null,
      ...(input.reason?.trim() ? { reason: input.reason.trim() } : {}),
    },
  }).then(changed);

const command = (path: string, institutionId: string, record: ProcessingRecord, idempotencyKey: string, body: Record<string, unknown> = {}) =>
  gale<ProcessingRecord>(path, { method: 'POST', institutionId, idempotencyKey, body: { expectedRevision: record.revision, ...body } }).then(changed);

export const markReady = (institutionId: string, record: ProcessingRecord, key: string) => command(R.ready(record.id), institutionId, record, key);

export const publishRecord = (institutionId: string, record: ProcessingRecord, key: string) => command(R.publish(record.id), institutionId, record, key);

export const withdrawRecord = (institutionId: string, record: ProcessingRecord, reason: string, key: string) =>
  command(R.withdraw(record.id), institutionId, record, key, { reason: reason.trim() });

export const reinstateRecord = (institutionId: string, record: ProcessingRecord, input: { reason: string; visibility: Visibility; embargoUntil: string | null }, key: string) =>
  command(R.reinstate(record.id), institutionId, record, key, {
    reason: input.reason.trim(),
    visibility: input.visibility,
    embargoUntil: input.visibility === 'embargoed' ? input.embargoUntil : null,
  });

/** Uploads a corrected PDF (reserve, send the bytes, verify) and returns the upload id for correct-file. */
export async function uploadCorrectedFile(institutionId: string, recordId: string, file: File): Promise<string> {
  const reservation = await gale<{ uploadId: string; uploadUrl: string; requiredHeaders: Record<string, string> }>(R.fileUpload(recordId), {
    method: 'POST',
    institutionId,
    body: { filename: file.name, sizeBytes: file.size, contentType: 'application/pdf' },
  });
  const sent = await fetch(reservation.uploadUrl, { method: 'PUT', headers: reservation.requiredHeaders, body: file });
  if (!sent.ok) throw new Error(`The file could not be uploaded (${sent.status}).`);
  await gale(R.completeFileUpload(recordId, reservation.uploadId), { method: 'POST', institutionId });
  return reservation.uploadId;
}

/** Activates the corrected PDF. The previous file and the academic approval stay unchanged. */
export const correctFile = (institutionId: string, record: ProcessingRecord, uploadId: string, reason: string, key: string) =>
  command(R.correctFile(record.id), institutionId, record, key, { uploadId, reason: reason.trim() });

/** About 60 seconds. Open it straight away. */
export const getRecordFile = (institutionId: string, recordId: string) =>
  gale<{ recordId: string; fileVersionId: string; downloadUrl: string; expiresAt: string }>(R.download(recordId), { institutionId, query: { institutionId } });
