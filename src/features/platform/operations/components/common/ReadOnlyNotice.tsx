import { useState } from 'react';
import { Button, ConfirmDialog } from '@/shared/components/ui';
import { OV_COMMON } from '@/features/platform/operations/content';

/** Button that explains why changes cannot be made from this workspace. */
export function ReadOnlyNotice() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" size="sm" leftIcon="lock" onClick={() => setOpen(true)}>
        {OV_COMMON.requestChange}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
        tone="info"
        icon="lock"
        title={OV_COMMON.readOnlyTitle}
        description={OV_COMMON.readOnlyText}
        confirmLabel={OV_COMMON.gotIt}
        hideCancel
      />
    </>
  );
}
