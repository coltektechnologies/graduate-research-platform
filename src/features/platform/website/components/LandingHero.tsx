import type { ReactNode } from 'react';
import { Icon } from '@/shared/components/icons';
import { StatusBadge } from '@/shared/components/ui';
import { APP_CONFIG } from '@/shared/config/app';
import { LANDING_CONTENT } from '../content';
import { LifecyclePreview } from './LifecyclePreview';

/** Hero: identity, purpose, "coming soon" notice and product preview. */
export function LandingHero({ actions }: { actions?: ReactNode }) {
  const { status, headline, comingSoon } = LANDING_CONTENT;

  return (
    <section className="grid grid-cols-1 items-center gap-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
      <div className="flex flex-col items-start gap-6">
        <StatusBadge tone="info" size="lg" dot pulse>
          {status}
        </StatusBadge>

        <div className="flex flex-col gap-4">
          <h1 className="text-display-sm font-bold text-fg sm:text-display xl:text-display-lg">
            {headline.lead} <span className="underline-accent whitespace-nowrap">{headline.accent}</span>
          </h1>
          <p className="max-w-xl text-body-lg text-fg-muted">{APP_CONFIG.description}</p>
        </div>

        <div className="flex w-full max-w-xl items-start gap-3 rounded-md border border-border bg-surface/80 p-4 shadow-xs backdrop-blur-sm">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-accent">
            <Icon name="clock" size="md" />
          </span>
          <div className="flex flex-col gap-0.5">
            <p className="text-body font-semibold text-fg">{comingSoon.title}</p>
            <p className="text-caption text-fg-muted">{comingSoon.body}</p>
          </div>
        </div>

        {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      </div>

      <LifecyclePreview className="lg:justify-self-end" />
    </section>
  );
}
