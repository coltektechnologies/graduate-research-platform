import { Link } from 'react-router-dom';
import { ThemeToggle } from '@/app/layouts/ThemeToggle';
import { PATHS } from '@/app/router/paths';
import { LANDING_CONTENT, LANDING_PILLARS, LandingHero, PillarGrid, SiteHeader } from '@/features/platform/website';
import { Icon } from '@/shared/components/icons';
import { buttonClasses } from '@/shared/components/ui';
import { APP_CONFIG } from '@/shared/config/app';

const CURRENT_YEAR = new Date().getFullYear();

/** Public landing page shown while the platform is under development. */
export default function LandingPage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-app">
      {/* Academic "research notebook" backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid mask-fade opacity-70" />
        <div className="absolute -top-40 left-1/2 h-[520px] w-[920px] -translate-x-1/2 rounded-full bg-primary-soft blur-3xl" />
        <div className="absolute top-40 -right-40 h-80 w-80 rounded-full bg-accent-soft blur-3xl" />
      </div>

      <SiteHeader actions={<ThemeToggle />} />

      <main className="mx-auto flex w-full max-w-main flex-1 flex-col gap-20 px-4 pt-6 pb-16 md:px-6 md:pt-10 lg:gap-24 lg:px-content-inset lg:pt-14">
        <LandingHero
          actions={
            <>
              <a
                href={`mailto:${APP_CONFIG.supportEmail}`}
                className={buttonClasses({ variant: 'primary', size: 'lg' })}
              >
                <Icon name="mail" size="md" />
                {LANDING_CONTENT.contactLabel}
              </a>
              {import.meta.env.DEV && (
                <Link to={PATHS.platform.designSystem} className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
                  {LANDING_CONTENT.designSystemLabel}
                  <Icon name="arrowRight" size="md" />
                </Link>
              )}
            </>
          }
        />

        <section aria-labelledby="pillars-heading" className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <p className="text-caption font-semibold tracking-widest text-primary uppercase">What it covers</p>
            <h2 id="pillars-heading" className="text-section font-semibold text-fg">
              One record for every stage of a graduate thesis
            </h2>
          </div>
          <PillarGrid pillars={LANDING_PILLARS} />
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-main flex-col gap-2 px-4 py-6 text-caption text-fg-muted sm:flex-row sm:items-center sm:justify-between md:px-6 lg:px-content-inset">
          <p>
            © {CURRENT_YEAR} {APP_CONFIG.name}
          </p>
          <p className="inline-flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            {LANDING_CONTENT.status}
          </p>
        </div>
      </footer>
    </div>
  );
}
