import { gale } from './gale';

interface Reservation {
  uploadId: string;
  uploadUrl: string;
  requiredHeaders?: Record<string, string>;
}

export interface UploadOptions {
  institutionId: string;
  file: File;
  /** POST that reserves the upload and returns a short-lived PUT URL. */
  reservePath: string;
  /** Extra reservation fields, e.g. the case id. Filename, size and type are added. */
  reserveBody?: Record<string, unknown>;
  /** POST that asks the backend to verify the stored bytes. */
  completePath: (uploadId: string) => string;
  /** DELETE that releases a reservation whose bytes never arrived. */
  cancelPath?: (uploadId: string) => string;
  /** 0–100 while the bytes are sent. */
  onProgress?: (percent: number) => void;
  /** How many times a failed byte transfer is retried. */
  retries?: number;
  /** Every upload the backend accepts today is a PDF. */
  contentType?: string;
}

export class UploadError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'UploadError';
  }
}

/** Sends the bytes with progress. Resolves with the HTTP status. */
const put = (url: string, file: File, headers: Record<string, string>, onProgress?: (percent: number) => void) =>
  new Promise<number>((resolve) => {
    const request = new XMLHttpRequest();
    request.open('PUT', url);
    for (const [name, value] of Object.entries(headers)) request.setRequestHeader(name, value);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => resolve(request.status);
    request.onerror = () => resolve(0);
    request.onabort = () => resolve(0);
    request.send(file);
  });

const retryable = (status: number) => status === 0 || status === 408 || status === 429 || status >= 500;

/**
 * The one upload flow for every PDF: reserve, PUT the bytes (with progress and retries), then complete.
 * Returns the upload id the next command needs.
 */
export async function uploadFile({ institutionId, file, reservePath, reserveBody = {}, completePath, cancelPath, onProgress, retries = 2, contentType = 'application/pdf' }: UploadOptions): Promise<string> {
  const reservation = await gale<Reservation>(reservePath, {
    method: 'POST',
    institutionId,
    body: { ...reserveBody, filename: file.name, contentType, sizeBytes: file.size },
  });
  const headers = reservation.requiredHeaders ?? { 'Content-Type': contentType };

  let status = 0;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    onProgress?.(0);
    status = await put(reservation.uploadUrl, file, headers, onProgress);
    if (status >= 200 && status < 300) break;
    if (!retryable(status) || attempt === retries) {
      if (cancelPath) await gale(cancelPath(reservation.uploadId), { method: 'DELETE', institutionId }).catch(() => undefined);
      throw new UploadError(status === 0 ? 'The connection dropped while uploading the file. Try again.' : `The file could not be uploaded (${status}). Try again.`, status);
    }
    await new Promise((done) => setTimeout(done, 800 * (attempt + 1)));
  }

  await gale(completePath(reservation.uploadId), { method: 'POST', institutionId });
  onProgress?.(100);
  return reservation.uploadId;
}
