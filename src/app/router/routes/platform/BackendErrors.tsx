import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { ApiError } from '@/shared/api';
import { APP_CONFIG } from '@/shared/config/app';
import { useToast } from '@/shared/hooks/useToast';

const TEXT = {
  title: 'The change was not saved',
  network: 'Gale could not reach the server. Check your connection and try again.',
  reference: (id: string) => `Reference: ${id}`,
};

/**
 * Shows backend errors from actions as a toast. Screens handle record
 * conflicts themselves; anything else they do not catch appears here.
 */
export function BackendErrors() {
  const toast = useToast();

  useEffect(() => {
    if (APP_CONFIG.useMocks) return undefined;
    const onRejection = (event: PromiseRejectionEvent) => {
      const error: unknown = event.reason;
      if (!(error instanceof ApiError)) return;
      event.preventDefault();
      const transport = error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT';
      const detail = error.requestId ? TEXT.reference(error.requestId) : undefined;
      toast.error(TEXT.title, transport ? TEXT.network : [error.message, detail].filter(Boolean).join(' · '));
    };
    window.addEventListener('unhandledrejection', onRejection);
    return () => window.removeEventListener('unhandledrejection', onRejection);
  }, [toast]);

  return <Outlet />;
}
