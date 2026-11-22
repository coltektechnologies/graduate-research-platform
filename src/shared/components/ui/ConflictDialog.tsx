import type { ConflictState } from '@/shared/hooks/useConflict';
import { Button } from './Button';
import { UI_TEXT } from './config';
import { ConfirmDialog } from './ConfirmDialog';

export interface ConflictDialogText {
  title: string;
  description: string;
  loaded: (version: number) => string;
  latest: (version: number) => string;
  review: string;
  retry: string;
}

export interface ConflictDialogProps {
  conflict: ConflictState | null;
  onReview: () => void;
  onRetry: () => void;
  retrying?: boolean;
  text?: Partial<ConflictDialogText>;
}

/** Tells the user the record changed since it was loaded, without losing their input. */
export function ConflictDialog({ conflict, onReview, onRetry, retrying = false, text }: ConflictDialogProps) {
  const copy = { ...UI_TEXT.conflict, ...text };

  return (
    <ConfirmDialog
      open={conflict !== null}
      onClose={onReview}
      tone="warning"
      icon="refresh"
      title={copy.title}
      description={copy.description}
      summary={
        conflict && (
          <>
            <span>{copy.loaded(conflict.loaded)}</span>
            <span>{copy.latest(conflict.latest)}</span>
          </>
        )
      }
      actionsAlign="start"
      actions={
        <>
          <Button variant="secondary" onClick={onReview} disabled={retrying}>
            {copy.review}
          </Button>
          <Button onClick={onRetry} loading={retrying}>
            {copy.retry}
          </Button>
        </>
      }
    />
  );
}
