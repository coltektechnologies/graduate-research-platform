import { gale, resolveInstitutionId } from '@/shared/api';
import type { StoredFile } from '@/shared/types/lifecycle';
import { downloadText } from '@/shared/utils/csv';
import { formatDateTime, formatFileSize } from '@/shared/utils/format';

/** Largest thesis file accepted, in bytes. Mirrors the backend limit. */
export const MAX_FILE_BYTES = 50_000_000;

export const FILE_PICKER_TEXT = {
  hint: 'Drop a PDF here or choose a file',
  uploading: 'Uploading…',
  remove: 'Remove file',
  retry: 'Retry upload',
  failed: (name: string) => `${name} · upload failed`,
  notPdf: 'Only PDF files can be uploaded. Choose a PDF and try again.',
  empty: 'The file is empty. Choose the complete PDF and try again.',
  tooLarge: (limit: string) => `The file is larger than ${limit}. Compress the PDF and try again.`,
} as const;

/** Returns a reason the file cannot be used, or null when it is acceptable. */
export const validateThesisFile = (file: Pick<File, 'name' | 'size' | 'type'>, maxBytes = MAX_FILE_BYTES): string | null => {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) return FILE_PICKER_TEXT.notPdf;
  if (file.size === 0) return FILE_PICKER_TEXT.empty;
  if (file.size > maxBytes) return FILE_PICKER_TEXT.tooLarge(formatFileSize(maxBytes));
  return null;
};

/**
 * Opens a stored file. Live files carry a `downloadPath`: the API returns a
 * signed URL valid for about 60 seconds, which is opened at once and never
 * cached. Mock files have no storage, so a text receipt is saved instead.
 *
 * The tab is opened before the request so pop-up blockers allow it.
 */
export const downloadStoredFile = (file: StoredFile, onError?: (message: string) => void): void => {
  if (!file.downloadPath) {
    downloadText(
      `${file.name.replace(/\.pdf$/i, '')}-receipt.txt`,
      [`File: ${file.name}`, `Size: ${formatFileSize(file.sizeBytes)}`, `Stored: ${formatDateTime(file.uploadedAt)}`, '', 'File storage is not connected in this preview build.'].join('\n'),
      'text/plain',
    );
    return;
  }
  const path = file.downloadPath;
  const tab = window.open('', '_blank');
  void (async () => {
    try {
      const institutionId = (await resolveInstitutionId()) ?? undefined;
      const { downloadUrl } = await gale<{ downloadUrl: string }>(path, { institutionId });
      if (tab) {
        tab.opener = null;
        tab.location.href = downloadUrl;
      } else {
        window.location.assign(downloadUrl);
      }
    } catch (error) {
      tab?.close();
      onError?.(error instanceof Error ? error.message : String(error));
    }
  })();
};
