import { Button, ConfirmDialog } from '@/shared/components/ui';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';

const TEXT = COMMON_TEXT.conflict;

export interface ConflictState {
  loaded: number;
  latest: number;
}

export interface ConflictDialogProps {
  conflict: ConflictState | null;
  onReview: () => void;
  onRetry: () => void;
  retrying?: boolean;
}

/** Tells the admin the record changed since it was loaded, without losing their input. */
export function ConflictDialog({ conflict, onReview, onRetry, retrying = false }: ConflictDialogProps) {
  return (
    <ConfirmDialog
      open={conflict !== null}
      onClose={onReview}
      tone="warning"
      icon="refresh"
      title={TEXT.title}
      description={TEXT.description}
      summary={
        conflict && (
          <>
            <span>{TEXT.loaded(conflict.loaded)}</span>
            <span>{TEXT.latest(conflict.latest)}</span>
          </>
        )
      }
      actionsAlign="start"
      actions={
        <>
          <Button variant="secondary" onClick={onReview} disabled={retrying}>
            {TEXT.review}
          </Button>
          <Button onClick={onRetry} loading={retrying}>
            {TEXT.retry}
          </Button>
        </>
      }
    />
  );
}
