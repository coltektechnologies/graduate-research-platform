import { Link, Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import { PATHS } from "@/app/router/paths";
import { useRouteMeta } from "@/app/router/useRouteMeta";
import { Icon, type IconName } from "@/shared/components/icons";
import { PageHeader } from "@/shared/components/ui";
import { APP_CONFIG } from "@/shared/config/app";
import { isPlatformRole } from "@/shared/config/roles";
import { useSession } from "@/shared/hooks/useSession";
import { cn } from "@/shared/utils/cn";
import { AccountMenu } from "./AccountMenu";
import { SHELL_TEXT } from "./content";
import { ROLE_HOME } from "./navigation";
import { ThemeToggle } from "./ThemeToggle";

const TEXT = SHELL_TEXT.account;

const ACCOUNT_NAV: readonly {
  to: string;
  label: string;
  icon: IconName;
  academicOnly?: boolean;
}[] = [
  { to: PATHS.account.profile, label: TEXT.items.profile, icon: "user" },
  { to: PATHS.account.security, label: TEXT.items.security, icon: "shield" },
  {
    to: PATHS.account.appearance,
    label: TEXT.items.appearance,
    icon: "palette",
  },
  {
    to: PATHS.account.academicContext,
    label: TEXT.items.academicContext,
    icon: "layers",
    academicOnly: true,
  },
];

/** Frame for account pages: a slim top bar, the account menu and the page. */
export function AccountShell() {
  const { user } = useSession();
  const location = useLocation();
  const meta = useRouteMeta();
  if (!user)
    return (
      <Navigate
        to={PATHS.auth.signIn}
        replace
        state={{ from: location.pathname }}
      />
    );

  const home = ROLE_HOME[user.role];
  const plain = meta?.layout === "plain";

  return (
    <div className="min-h-dvh bg-app">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-topbar max-w-main items-center gap-4 px-4 md:px-6 lg:px-content-inset">
          <Link
            to={home}
            className="inline-flex items-center gap-2 type-card-heading text-fg"
          >
            <span className="inline-flex size-8 items-center justify-center rounded-xs bg-brand-teal type-label text-on-dark">
              {APP_CONFIG.workspace.mark}
            </span>
            <span className="hidden sm:inline">
              {APP_CONFIG.workspace.name}
            </span>
          </Link>
          <p className="ml-auto hidden type-label text-fg-muted uppercase md:block">
            {TEXT.crumbRoot} / {meta?.crumb ?? meta?.title}
          </p>
          <Link
            to={home}
            className="ml-auto inline-flex items-center gap-1.5 type-label text-primary hover:underline md:ml-4"
          >
            <Icon name="arrowLeft" size="sm" />
            {TEXT.back}
          </Link>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <AccountMenu />
          </div>
        </div>
      </header>

      <main
        key={location.pathname}
        className="mx-auto flex w-full max-w-main animate-rise flex-col gap-6 px-4 py-8 md:px-6 lg:px-content-inset"
      >
        {!plain && meta && (
          <PageHeader title={meta.title} description={meta.description} />
        )}
        {plain ? (
          <Outlet />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
            <aside className="flex h-fit min-w-0 flex-col gap-5 rounded-md border border-border bg-surface p-4 shadow-xs">
              <nav aria-label={TEXT.navLabel} className="flex flex-col gap-1">
                <p className="px-3 pb-1 type-label text-fg-subtle uppercase">
                  {TEXT.navLabel}
                </p>
                <ul className="flex gap-1 overflow-x-auto lg:flex-col scrollbar-none">
                  {ACCOUNT_NAV.filter(
                    (item) => !item.academicOnly || !isPlatformRole(user.role),
                  ).map((item) => (
                    <li key={item.to} className="shrink-0">
                      <NavLink
                        to={item.to}
                        className={({ isActive }) =>
                          cn(
                            "flex items-center gap-2.5 rounded-sm px-3 py-2 type-label transition-colors duration-150",
                            isActive
                              ? "bg-primary-soft text-primary"
                              : "text-fg-muted hover:bg-surface-muted hover:text-fg",
                          )
                        }
                      >
                        <Icon name={item.icon} size="sm" />
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="hidden flex-col gap-1 border-t border-border px-3 pt-4 lg:flex">
                <p className="type-label text-fg">{TEXT.helpTitle}</p>
                <p className="text-caption text-fg-muted">
                  {isPlatformRole(user.role)
                    ? TEXT.platformHelpText
                    : TEXT.helpText}
                </p>
              </div>
            </aside>
            <div className="min-w-0">
              <Outlet />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
