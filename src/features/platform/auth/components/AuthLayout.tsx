import type { ReactNode } from "react";
import { Icon } from "@/shared/components/icons";
import { Skeleton } from "@/shared/components/ui";
import { APP_CONFIG } from "@/shared/config/app";
import { cn } from "@/shared/utils/cn";
import { staggerStyle } from "@/shared/utils/stagger";

export interface AuthPanelContent {
  eyebrow: string;
  /** Leave empty to show a loading line while the title loads. */
  title?: string;
  description?: string;
  card?: { title: string; items?: readonly string[]; text?: string };
  footnote?: string;
  footerLinks?: readonly string[];
}

export interface AuthLayoutProps {
  panel: AuthPanelContent;
  /** Small pill in the top-right corner, e.g. "Secure sign-in · UENR". Falls back to a neutral label when no institution is known. */
  contextLabel?: string;
  children: ReactNode;
}

/** Gale mark used on signed-out screens. */
export function AuthBrand() {
  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex size-10 items-center justify-center rounded-sm bg-brand-teal type-label text-on-dark">
        {APP_CONFIG.workspace.mark}
      </span>
      <span className="type-section text-on-dark">
        {APP_CONFIG.workspace.name}
      </span>
    </div>
  );
}

/** Split layout for signed-out screens: brand panel on the left, the form card on the right. */
export function AuthLayout({ panel, contextLabel, children }: AuthLayoutProps) {
  return (
    <div className="relative grid min-h-dvh overflow-hidden bg-auth-canvas lg:grid-cols-2">
      {/* Decorative shapes */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-[calc(50%-9rem)] z-5 hidden size-56 animate-float rounded-full bg-brand-blue lg:block"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-24 z-5 hidden size-64 animate-float rounded-full bg-brand-teal [animation-delay:1.5s] lg:block"
      />

      <aside className="relative flex flex-col gap-6 bg-auth-panel px-6 py-8 text-on-dark sm:px-10 lg:min-h-dvh lg:justify-between lg:px-14 lg:py-12">
        <div className="relative z-10 flex flex-col gap-6 lg:gap-10">
          <AuthBrand />
          <div className="flex flex-col gap-3">
            <p className="type-label text-brand-teal uppercase">
              {panel.eyebrow}
            </p>
            {panel.title ? (
              <h1 className="max-w-md type-page-title text-on-dark lg:type-display">
                {panel.title}
              </h1>
            ) : (
              <Skeleton className="h-8 w-72 bg-on-dark/15" />
            )}
            {panel.description && (
              <p className="hidden max-w-md type-body text-on-dark/70 sm:block">
                {panel.description}
              </p>
            )}
          </div>
          {panel.card && (
            <div className="hidden max-w-md flex-col gap-3 rounded-md border border-on-dark/10 bg-auth-panel-card p-5 lg:flex">
              <p className="type-card-heading text-on-dark">
                {panel.card.title}
              </p>
              {panel.card.text && (
                <p className="text-caption text-on-dark/70">
                  {panel.card.text}
                </p>
              )}
              {panel.card.items && (
                <ul className="stagger flex flex-col gap-2">
                  {panel.card.items.map((item, index) => (
                    <li
                      key={item}
                      style={staggerStyle(index + 2)}
                      className="flex items-center gap-2 text-caption text-on-dark/85"
                    >
                      <Icon
                        name="check"
                        size="sm"
                        className="text-brand-teal"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        <div className="relative z-10 hidden flex-col gap-2 pl-40 lg:flex">
          {panel.footnote && (
            <p className="max-w-md text-caption text-on-dark/60">
              {panel.footnote}
            </p>
          )}
          {panel.footerLinks && (
            <p className="text-caption text-on-dark/60">
              {panel.footerLinks.join(" · ")}
            </p>
          )}
        </div>
      </aside>

      <main className="relative z-10 flex flex-col items-center justify-center gap-4 px-4 py-10 sm:px-8">
        {contextLabel && (
          <p className="inline-flex items-center gap-1.5 self-end rounded-pill border border-border bg-surface px-3 py-1.5 type-label text-fg-muted shadow-xs lg:absolute lg:top-6 lg:right-8">
            <Icon name="lock" size="xs" className="text-success" />
            {contextLabel}
          </p>
        )}
        {children}
      </main>
    </div>
  );
}

export interface AuthCardProps {
  eyebrow?: string;
  title: string;
  description?: string;
  /** Pill shown above the card, e.g. "Reset password". */
  badge?: string;
  children: ReactNode;
  /** Content shown under the card. */
  after?: ReactNode;
  /** Plays a shake when this value changes, used after a failed attempt. */
  shakeKey?: number;
  className?: string;
}

/** White form card used by every signed-out screen. */
export function AuthCard({
  eyebrow,
  title,
  description,
  badge,
  children,
  after,
  shakeKey = 0,
  className,
}: AuthCardProps) {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      {badge && (
        <span className="w-fit animate-rise rounded-pill border border-primary/20 bg-primary-soft px-3 py-1 type-label text-primary">
          {badge}
        </span>
      )}
      <section
        key={shakeKey}
        className={cn(
          "flex flex-col gap-6 rounded-lg border border-border bg-surface p-6 shadow-lg sm:p-8",
          shakeKey > 0 ? "animate-shake" : "animate-pop-in",
          className,
        )}
      >
        <header className="flex flex-col gap-2">
          {eyebrow && (
            <p className="type-label text-primary uppercase">
              {eyebrow}
            </p>
          )}
          <h2 className="type-page-title text-fg">{title}</h2>
          {description && (
            <p className="type-body text-fg-muted">{description}</p>
          )}
        </header>
        {children}
      </section>
      {/* Content under the card sits on the dark background, so it uses the dark theme colours. */}
      {after && <div data-theme="dark">{after}</div>}
    </div>
  );
}
