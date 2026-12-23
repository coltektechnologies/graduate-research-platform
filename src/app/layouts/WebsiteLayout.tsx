import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { FOOTER, LOGO, NAV_LINKS, REQUEST_DEMO, SIGN_IN } from '@/app/pages/platform/website/content/site';
import { PATHS } from '@/app/router/paths';
import { WebsiteFooter, WebsiteHeader } from '@/features/platform/website';
import { APP_CONFIG } from '@/shared/config/app';
import { useSession } from '@/shared/hooks/useSession';
import { ROLE_HOME } from './navigation';

const OPEN_WORKSPACE = 'Open workspace';

/** Shared frame for every website page: header, page content, footer. */
export function WebsiteLayout() {
  const { hash, pathname } = useLocation();
  const { user } = useSession();
  // Signed-in visitors go back to their workspace instead of signing in again.
  const account = user && !APP_CONFIG.useMocks ? { label: OPEN_WORKSPACE, to: ROLE_HOME[user.role] } : SIGN_IN;

  // Scroll to a section when the link has a #hash, e.g. /about#contact.
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash, pathname]);

  return (
    <div className="flex min-h-dvh flex-col bg-app font-website">
      <WebsiteHeader
        logo={LOGO}
        homePath={PATHS.website.home}
        links={NAV_LINKS}
        signIn={account}
        primaryAction={REQUEST_DEMO}
      />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <WebsiteFooter
        logo={LOGO}
        homePath={PATHS.website.home}
        tagline={FOOTER.tagline}
        links={NAV_LINKS}
        legalLinks={FOOTER.legalLinks}
        copyright={FOOTER.copyright}
      />
    </div>
  );
}
