import { Link } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { useRouteMeta } from '@/app/router/useRouteMeta';
import { useUnreadNotificationCount } from '@/features/platform/notifications';
import { Icon } from '@/shared/components/icons';
import { Button } from '@/shared/components/ui';
import { AccountMenu } from './AccountMenu';
import { ThemeToggle } from './ThemeToggle';

export interface TopbarProps {
  onOpenNavigation: () => void;
}

/** Main-area header: navigation trigger (below desktop), context title and account actions. */
export function Topbar({ onOpenNavigation }: TopbarProps) {
  const meta = useRouteMeta();
  const unread = useUnreadNotificationCount();
  const label = unread > 0 ? `Notifications, ${unread > 99 ? 'more than 99' : unread} unread` : 'Notifications';

  return (
    <header className="sticky top-0 z-30 flex h-topbar shrink-0 items-center gap-3 border-b border-border bg-app/90 px-4 backdrop-blur-md md:px-6 lg:px-content-inset">
      <Button
        variant="ghost"
        size="icon"
        leftIcon="menu"
        onClick={onOpenNavigation}
        aria-label="Open navigation"
        className="-ml-2 lg:hidden"
      />
      <p className="truncate text-body font-medium text-fg-muted lg:hidden">{meta?.title}</p>
      <div className="ml-auto flex items-center gap-1.5">
        <Link
          to={PATHS.platform.notifications}
          aria-label={label}
          title={label}
          className="relative inline-flex size-9 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <Icon name="notifications" className="size-5" />
          {unread > 0 && (
            <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 min-w-4 rounded-pill bg-danger px-1 text-center text-[0.625rem] leading-4 font-semibold text-white">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </Link>
        <ThemeToggle />
        <AccountMenu />
      </div>
    </header>
  );
}
