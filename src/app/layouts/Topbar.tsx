import { useRouteMeta } from '@/app/router/useRouteMeta';
import { Button } from '@/shared/components/ui';
import { AccountMenu } from './AccountMenu';
import { ThemeToggle } from './ThemeToggle';

export interface TopbarProps {
  onOpenNavigation: () => void;
}

/** Main-area header: navigation trigger (below desktop), context title and account actions. */
export function Topbar({ onOpenNavigation }: TopbarProps) {
  const meta = useRouteMeta();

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
        <ThemeToggle />
        <AccountMenu />
      </div>
    </header>
  );
}
