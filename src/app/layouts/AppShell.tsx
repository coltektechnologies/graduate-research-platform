import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { useBreakpoint } from '@/shared/hooks/useMediaQuery';
import { useSession } from '@/shared/hooks/useSession';
import { cn } from '@/shared/utils/cn';
import { BottomNav } from './BottomNav';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useSidebarCollapsed } from './useSidebarCollapsed';

/**
 * Signed-in application frame: sidebar and main content.
 * Pages render inside <Outlet /> and only provide their own content.
 *
 *   ≥1024px  sidebar fixed; can collapse to icons (remembered per browser)
 *   <1024px  sidebar becomes a drawer opened from the top bar
 *   <768px   main destinations move to a bottom navigation bar
 */
export function AppShell() {
  const { user } = useSession();
  const location = useLocation();
  const [drawerRequested, setDrawerOpen] = useState(false);
  const isDesktop = useBreakpoint('laptop');
  const sidebar = useSidebarCollapsed();
  // The drawer only exists below the desktop checkpoint.
  const drawerOpen = drawerRequested && !isDesktop;

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setDrawerOpen(false);
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  if (!user) return <Navigate to={PATHS.auth.signIn} replace state={{ from: location.pathname }} />;

  return (
    <div className="min-h-dvh bg-app">
      {/* Desktop sidebar */}
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <Sidebar collapsed={sidebar.collapsed} onToggleCollapse={sidebar.toggle} />
      </div>

      {/* Tablet and mobile drawer */}
      <div className={cn('fixed inset-0 z-50 lg:hidden', drawerOpen ? 'visible' : 'invisible')} aria-hidden={!drawerOpen}>
        <button
          type="button"
          aria-label="Close navigation"
          tabIndex={drawerOpen ? 0 : -1}
          onClick={() => setDrawerOpen(false)}
          className={cn('absolute inset-0 bg-overlay transition-opacity duration-200', drawerOpen ? 'opacity-100' : 'opacity-0')}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
          inert={!drawerOpen}
          className={cn(
            'absolute inset-y-0 left-0 shadow-lg transition-transform duration-200 ease-standard',
            drawerOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <Sidebar onNavigate={() => setDrawerOpen(false)} />
        </div>
      </div>

      <div
        className={cn(
          'flex min-h-dvh flex-col transition-[padding] duration-200 ease-standard',
          sidebar.collapsed ? 'lg:pl-sidebar-collapsed' : 'lg:pl-sidebar',
        )}
      >
        <Topbar onOpenNavigation={() => setDrawerOpen(true)} />
        <main
          id="main"
          className="mx-auto w-full max-w-main flex-1 px-4 pt-6 pb-[calc(var(--spacing-bottom-nav)+1.5rem)] md:px-6 md:pb-10 lg:px-content-inset lg:pt-8"
        >
          {/* Keyed by path so each page plays its entry animation. */}
          <div key={location.pathname} className="animate-rise">
            <Outlet />
          </div>
        </main>
      </div>

      <BottomNav onOpenMore={() => setDrawerOpen(true)} />
    </div>
  );
}
