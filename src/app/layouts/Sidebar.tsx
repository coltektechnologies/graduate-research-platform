import { PATHS } from '@/app/router/paths';
import { IdentityBlock, SidebarNavItem } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import { MOCK_SESSION_USER } from '@/mocks/session';
import { NAV_SECTIONS, type NavSection } from './navigation';
import { WorkspaceMark } from './WorkspaceMark';

export interface SidebarProps {
  sections?: NavSection[];
  onNavigate?: () => void;
  className?: string;
}

/** Fixed 252px navigation column (Figma: Theme parity / Desktop frame & shell sizing). */
export function Sidebar({ sections = NAV_SECTIONS, onNavigate, className }: SidebarProps) {
  const user = MOCK_SESSION_USER;

  return (
    <aside
      aria-label="Primary"
      className={cn('flex h-full w-sidebar flex-col bg-sidebar text-sidebar-fg dark:border-r dark:border-sidebar-border', className)}
    >
      <div className="flex h-topbar shrink-0 items-center px-5">
        <WorkspaceMark />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:thin]">
        {sections.map((section) => (
          <div key={section.id} className="mt-4 first:mt-0">
            <p className="px-3 pb-2 text-micro font-semibold tracking-wider text-sidebar-fg-muted uppercase">
              {section.label}
            </p>
            <ul className="flex flex-col gap-1">
              {section.items.map((item) => (
                <li key={item.id}>
                  <SidebarNavItem
                    to={item.to}
                    label={item.title}
                    icon={item.id}
                    count={item.id === 'notifications' ? user.unreadNotifications : undefined}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 p-3">
        <IdentityBlock
          name={user.name}
          roleLabel={user.role}
          context={user.context}
          avatarUrl={user.avatarUrl}
          profileHref={PATHS.platform.profile}
          settingsHref={PATHS.platform.settings}
        />
      </div>
    </aside>
  );
}
