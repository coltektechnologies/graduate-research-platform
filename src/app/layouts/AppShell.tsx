import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useBreakpoint } from "@/shared/hooks/useMediaQuery";
import { cn } from "@/shared/utils/cn";
import { BottomNav } from "./BottomNav";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

/**
 * Raw application frame ("Theme parity"): 252px sidebar + main content.
 * Pages render inside <Outlet /> and only provide their own content — the shell
 * owns navigation, spacing and responsive behaviour.
 *
 *   ≥1024px  sidebar fixed
 *   <1024px  sidebar becomes a drawer opened from the top bar
 *   <768px   primary destinations move to a bottom navigation bar
 */
export function AppShell() {
  const [drawerRequested, setDrawerOpen] = useState(false);
  const isDesktop = useBreakpoint("laptop");
  // The drawer only exists below the desktop checkpoint.
  const drawerOpen = drawerRequested && !isDesktop;

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) =>
      event.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  return (
    <div className="min-h-dvh bg-app">
      {/* Desktop sidebar */}
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <Sidebar />
      </div>

      {/* Tablet / mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          drawerOpen ? "visible" : "invisible",
        )}
        aria-hidden={!drawerOpen}
      >
        <button
          type="button"
          aria-label="Close navigation"
          tabIndex={drawerOpen ? 0 : -1}
          onClick={() => setDrawerOpen(false)}
          className={cn(
            "absolute inset-0 bg-overlay transition-opacity duration-200",
            drawerOpen ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
          inert={!drawerOpen}
          className={cn(
            "absolute inset-y-0 left-0 shadow-lg transition-transform duration-200 ease-standard",
            drawerOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <Sidebar onNavigate={() => setDrawerOpen(false)} />
        </div>
      </div>

      <div className="flex min-h-dvh flex-col lg:pl-sidebar">
        <Topbar onOpenNavigation={() => setDrawerOpen(true)} />
        <main
          id="main"
          className="mx-auto w-full max-w-main flex-1 px-4 pt-6 pb-[calc(var(--rts-layout-bottom-nav-height)+1.5rem)] md:px-6 md:pb-10 lg:px-content-inset lg:pt-8"
        >
          <Outlet />
        </main>
      </div>

      <BottomNav onOpenMore={() => setDrawerOpen(true)} />
    </div>
  );
}
