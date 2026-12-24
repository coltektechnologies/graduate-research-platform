import { useCallback } from 'react';
import { useToast } from '@/shared/hooks/useToast';
import type { StoredFile } from '@/shared/types/lifecycle';
import { downloadStoredFile } from './filePicker';

const DOWNLOAD_FAILED = 'The file could not be opened';

/** Opens a stored file and reports a failure as a toast. */
export function useFileDownload() {
  const toast = useToast();
  return useCallback((file: StoredFile) => downloadStoredFile(file, (message) => toast.error(DOWNLOAD_FAILED, message)), [toast]);
}
