import type { ReactNode } from "react";
import { Icon } from "@/shared/components/icons";
import { GaleMark } from "@/shared/components/brand/GaleMark";
import { Skeleton } from "@/shared/components/ui";
import { APP_CONFIG } from "@/shared/config/app";
import { cn } from "@/shared/utils/cn";
import { AuthIllustration } from "./AuthIllustration";

export interface AuthPanelContent {
  /** Small line above the headline, e.g. the institution name. Undefined shows a loading line. */
  eyebrow?: string;
  /** Leave empty to show a loading line while the title loads. */
  title?: string;
  description?: string;
  card?: { title: string; items?: readonly string[]; text?: string };
  footnote?: string;
  footerLinks?: readonly string[];
}

export interface AuthLayoutProps {
  panel: AuthPanelContent;
  /** Kept for callers; the redesigned layout no longer shows a corner pill. */
  contextLabel?: string;
  children: ReactNode;
}

/** Gale mark used on signed-out screens: a graduation cap on a teal tile. */
export function AuthBrand() {
  return (
    <div className="flex items-center gap-3">
      <GaleMark />
      <span className="text-[1.375rem] font-semibold tracking-tight text-on-dark">{APP_CONFIG.workspace.name}</span>
    </div>
  );
}

/**
 * Split layout for signed-out screens: an illustrated brand panel on the left and
 * the form on a plain white side on the right. On small screens the panel sits on top.
 */
export function AuthLayout({ panel, children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh bg-surface font-website lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <aside className="relative flex flex-col justify-between gap-8 overflow-hidden bg-auth-panel px-6 py-7 text-on-dark sm:px-10 lg:min-h-dvh lg:px-14 lg:py-12">
        <AuthBrand />

        <AuthIllustration className="mx-auto hidden w-full max-w-[38rem] animate-rise sm:block" />

        <div className="flex max-w-xl flex-col gap-3.5">
          {panel.eyebrow === undefined ? (
            <Skeleton className="h-4 w-48 bg-on-dark/15" />
          ) : (
            <p className="type-label text-brand-teal uppercase">{panel.eyebrow}</p>
          )}
          {panel.title ? (
            <p className="text-[1.75rem] leading-tight font-semibold tracking-tight text-on-dark lg:text-[2.5rem]">{panel.title}</p>
          ) : (
            <Skeleton className="h-9 w-80 bg-on-dark/15" />
          )}
          {panel.description && <p className="hidden type-body text-on-dark/75 sm:block">{panel.description}</p>}
          {panel.card?.items && (
            <ul className="mt-1.5 hidden flex-wrap gap-x-5 gap-y-2 sm:flex">
              {panel.card.items.map((item) => (
                <li key={item} className="inline-flex items-center gap-2 type-body text-on-dark/90">
                  <Icon name="check" size="xs" className="text-brand-teal" />
                  {item}
                </li>
              ))}
            </ul>
          )}
          {panel.card?.text && (
            <div className="mt-1.5 hidden flex-col gap-1 sm:flex">
              <p className="type-body-medium text-on-dark">{panel.card.title}</p>
              <p className="type-body text-on-dark/75">{panel.card.text}</p>
            </div>
          )}
          {panel.footnote && <p className="hidden type-caption text-on-dark/60 lg:block">{panel.footnote}</p>}
          {panel.footerLinks && <p className="hidden type-caption text-on-dark/60 lg:block">{panel.footerLinks.join(' · ')}</p>}
        </div>
      </aside>

      <main className="flex flex-col items-center justify-center px-6 py-10 sm:px-8 lg:py-12">{children}</main>
    </div>
  );
}

export interface AuthCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  /** Content shown under the card. */
  after?: ReactNode;
  /** Plays a shake when this value changes, used after a failed attempt. */
  shakeKey?: number;
  className?: string;
}

/** Form block used by every signed-out screen. It sits straight on the white side, without a card. */
export function AuthCard({
  title,
  description,
  children,
  after,
  shakeKey = 0,
  className,
}: AuthCardProps) {
  return (
    <div className="flex w-full max-w-[25rem] flex-col gap-8">
      <section
        key={shakeKey}
        className={cn("flex flex-col gap-6", shakeKey > 0 ? "animate-shake" : "animate-rise", className)}
      >
        <header className="flex flex-col gap-2">
          <h1 className="text-[1.875rem] leading-tight font-semibold tracking-tight text-fg">{title}</h1>
          {description && <p className="type-body text-fg-muted">{description}</p>}
        </header>
        {children}
      </section>
      {after && <div className="border-t border-border pt-5">{after}</div>}
    </div>
  );
}
