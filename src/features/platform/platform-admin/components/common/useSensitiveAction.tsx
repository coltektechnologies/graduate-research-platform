import { useRef, useState } from 'react';
import { hasRecentReauth } from '@/features/platform/platform-admin/api/security';
import { ReauthDialog } from './ReauthDialog';

/**
 * Runs an action straight away when the admin re-authenticated recently,
 * otherwise asks for the password first and then runs it.
 */
export function useSensitiveAction() {
  const [open, setOpen] = useState(false);
  const pending = useRef<(() => void) | null>(null);

  const run = (action: () => void) => {
    if (hasRecentReauth()) {
      action();
      return;
    }
    pending.current = action;
    setOpen(true);
  };

  const dialog = (
    <ReauthDialog
      open={open}
      onClose={() => {
        pending.current = null;
        setOpen(false);
      }}
      onVerified={() => {
        setOpen(false);
        const action = pending.current;
        pending.current = null;
        action?.();
      }}
    />
  );

  return { run, dialog };
}
