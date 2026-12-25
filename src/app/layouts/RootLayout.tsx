import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useNavigation } from 'react-router-dom';
import { useRouteMeta } from '@/app/router/useRouteMeta';
import { APP_CONFIG } from '@/shared/config/app';
import { cn } from '@/shared/utils/cn';
import { ChatWidget } from './chat/ChatWidget';

/** Top-level layout: document title, scroll restoration, a navigation progress bar and the public chat button. */
export function RootLayout() {
  const meta = useRouteMeta();
  const navigation = useNavigation();
  const isNavigating = navigation.state !== 'idle';

  useEffect(() => {
    document.title = meta?.title && meta.title !== 'Welcome' ? `${meta.title} · ${APP_CONFIG.shortName}` : APP_CONFIG.name;
  }, [meta?.title]);

  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          'fixed inset-x-0 top-0 z-60 h-0.5 origin-left bg-primary transition-transform duration-500 ease-standard',
          isNavigating ? 'scale-x-75' : 'scale-x-0',
        )}
      />
      <Outlet />
      <ScrollRestoration />
      <ChatWidget />
    </>
  );
}
