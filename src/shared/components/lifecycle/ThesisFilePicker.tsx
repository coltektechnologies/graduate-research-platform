import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Icon } from '@/shared/components/icons';
import { Button, FileRow, StatusBadge } from '@/shared/components/ui';
import type { StoredFile } from '@/shared/types/lifecycle';
import { cn } from '@/shared/utils/cn';
import { FILE_PICKER_TEXT, MAX_FILE_BYTES, validateThesisFile } from './filePicker';

const TEXT = FILE_PICKER_TEXT;
/** Simulated upload time so the progress state is visible. */
const UPLOAD_MS = 700;

export interface ThesisFilePickerProps {
  label: string;
  /** Hint inside the drop zone. */
  hint?: string;
  /** Selected file, if any. */
  value: StoredFile | null;
  onChange: (file: StoredFile | null) => void;
  /** Badge shown beside the selected file, e.g. "Mutable" or "Ready". */
  badge?: string;
  disabled?: boolean;
  className?: string;
}

interface Failure {
  fileName: string;
  message: string;
  file: File;
}

/**
 * PDF picker with drag-and-drop. Validates type and size before accepting the
 * file and shows a recoverable failure state (Figma M02) when a file is rejected.
 */
export function ThesisFilePicker({ label, hint, value, onChange, badge, disabled = false, className }: ThesisFilePickerProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);

  const accept = (file: File) => {
    const problem = validateThesisFile(file, MAX_FILE_BYTES);
    if (problem) {
      setFailure({ fileName: file.name, message: problem, file });
      return;
    }
    setFailure(null);
    setUploading(true);
    window.setTimeout(() => {
      setUploading(false);
      onChange({ name: file.name, sizeBytes: file.size, uploadedAt: new Date().toISOString(), sourceFile: file });
    }, UPLOAD_MS);
  };

  const onInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) accept(file);
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const file = event.dataTransfer.files[0];
    if (file) accept(file);
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <p className="type-label text-fg">{label}</p>
      {value && !failure && (
        <FileRow
          name={value.name}
          type="PDF"
          sizeBytes={value.sizeBytes}
          updatedAt={value.uploadedAt}
          trailing={
            <div className="flex items-center gap-2">
              {badge && <StatusBadge tone="success">{badge}</StatusBadge>}
              {!disabled && (
                <Button variant="ghost" size="sm" onClick={() => onChange(null)}>
                  {TEXT.remove}
                </Button>
              )}
            </div>
          }
        />
      )}
      {failure && (
        <div role="alert" className="flex animate-rise flex-col gap-3 rounded-md border border-danger/25 bg-danger-soft p-4">
          <div className="flex flex-col gap-1">
            <p className="type-body-medium text-danger">{TEXT.failed(failure.fileName)}</p>
            <p className="type-caption text-fg">{failure.message}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="danger" onClick={() => setFailure(null)}>
              {TEXT.remove}
            </Button>
            <Button size="sm" onClick={() => inputRef.current?.click()}>
              {TEXT.retry}
            </Button>
          </div>
        </div>
      )}
      <label
        htmlFor={inputId}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'flex min-h-20 cursor-pointer items-center gap-3 rounded-md border border-dashed px-5 py-4 type-body text-fg-muted transition-colors duration-150',
          dragging ? 'border-primary bg-primary-soft text-primary' : 'border-border-strong bg-surface-muted hover:border-primary',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <Icon name={uploading ? 'spinner' : 'upload'} size="md" className={cn(uploading && 'animate-spin')} />
        <span>{uploading ? TEXT.uploading : (hint ?? TEXT.hint)}</span>
        <input ref={inputRef} id={inputId} type="file" accept="application/pdf,.pdf" className="sr-only" disabled={disabled || uploading} onChange={onInput} />
      </label>
    </div>
  );
}
